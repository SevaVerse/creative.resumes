import { createHash } from "node:crypto";
import { getJobsConfig, type BoardConfig } from "./config";
import { classifySector, deriveTags, isEntryLevel, isIndiaOrRemote } from "./classify";
import { isSafeHttpUrl, toIsoDate, truncate, truncateAtWord } from "./text";
import { withPay } from "./pay";
import { cleanDescription, DESCRIPTION_MAX, isTestPosting, plausiblePay, saysNoVacancy } from "./quality";
import { cleanPostalCode, cleanStreetAddress } from "./address";
import { fetchAdzuna } from "./sources/adzuna";
import { fetchAshbyBoard } from "./sources/ashby";
import { fetchGreenhouseBoard } from "./sources/greenhouse";
import { fetchLeverCompany } from "./sources/lever";
import { fetchSmartRecruitersCompany } from "./sources/smartrecruiters";
import { fetchFeed } from "./sources/rss";
import { CURATED_JOBS } from "@/data/jobs/curated";
import type { JobSource, RawJob, SourceResult, SourceScope } from "./types";
import type { JobUpsert } from "@/lib/db/jobs";

// The fetch-and-filter half of the jobs refresh. It has no database or Next.js imports, so the daily
// cron (aggregate.ts) and the offline dry run (scripts/jobs-dry-run.ts) share exactly the same rules.

// Each adapter's `source` value as stored on its rows, and the fetcher for one board.
const ATS_ADAPTERS: Record<BoardConfig["ats"], { source: string; fetch: (slug: string, name?: string) => Promise<RawJob[]> }> = {
  greenhouse: { source: "Greenhouse", fetch: fetchGreenhouseBoard },
  lever: { source: "Lever", fetch: fetchLeverCompany },
  ashby: { source: "Ashby", fetch: fetchAshbyBoard },
  smartrecruiters: { source: "SmartRecruiters", fetch: fetchSmartRecruitersCompany },
};

function boardSource(b: BoardConfig): JobSource {
  const adapter = ATS_ADAPTERS[b.ats];
  return {
    name: `${adapter.source}:${b.slug}`,
    fetch: () => adapter.fetch(b.slug, b.name),
    // Adapters store the display name (or the slug) as the organization, so it identifies the board's rows.
    scope: { source: adapter.source, organization: truncate((b.name || b.slug).trim(), 200) },
  };
}

export function buildSources(): JobSource[] {
  const cfg = getJobsConfig();
  const sources: JobSource[] = [{ name: "Curated", fetch: async () => CURATED_JOBS, scope: { source: "Curated" } }];
  if (cfg.adzuna) {
    const { appId, appKey } = cfg.adzuna;
    sources.push({ name: "Adzuna", fetch: () => fetchAdzuna(appId, appKey), scope: { source: "Adzuna" } });
  }
  for (const b of cfg.boards) sources.push(boardSource(b));
  for (const f of cfg.feeds) sources.push({ name: `Feed:${f.name}`, fetch: () => fetchFeed(f), scope: { source: f.name } });
  return sources;
}

export async function runSource(source: JobSource): Promise<SourceResult & { scope: SourceScope }> {
  try {
    return { source: source.name, jobs: await source.fetch(), scope: source.scope };
  } catch (error) {
    return { source: source.name, jobs: [], error: (error as Error).message, scope: source.scope };
  }
}

/**
 * Runs every source, a few at a time: boards that return full descriptions are large, and fetching all of
 * them at once starves the small ones into timeouts. Results keep the order of `sources`.
 */
export async function runSources(sources: JobSource[], concurrency = 8): Promise<Awaited<ReturnType<typeof runSource>>[]> {
  const results: Awaited<ReturnType<typeof runSource>>[] = new Array(sources.length);
  let next = 0;
  const worker = async () => {
    while (next < sources.length) {
      const i = next++;
      results[i] = await runSource(sources[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, sources.length) }, worker));
  return results;
}

function normalizeUrl(url: string): string {
  const u = new URL(url);
  for (const p of [...u.searchParams.keys()]) if (/^utm_|^ref$|^source$/i.test(p)) u.searchParams.delete(p);
  u.hash = "";
  return u.toString();
}

function jobId(job: RawJob, url: string): string {
  // Dedupe by URL; fall back to org+title for sources that rotate tracking URLs.
  const key = job.source === "Adzuna" ? `${job.organization}|${job.title}|${job.location ?? ""}`.toLowerCase() : url;
  return createHash("sha256").update(key).digest("hex").slice(0, 24);
}

const ORG_SUFFIXES = /\b(?:private|pvt|limited|ltd|llp|inc|incorporated|corp(?:oration)?|co|company|technologies|technology|tech|solutions|software|services|india)\b/g;

/** "Razorpay Software Private Limited" and "Razorpay" compare equal; so do "SDE-1 (Backend)" and "SDE 1 backend". */
function roleKey(job: RawJob): string {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ");
  const org = clean(job.organization).replace(ORG_SUFFIXES, " ").replace(/\s+/g, " ").trim();
  const title = clean(job.title).replace(/\s+/g, " ").trim();
  return `${org || clean(job.organization).trim()}|${title}`;
}

// When the same role arrives from several sources, keep the one closest to the employer:
// hand-curated entries, then the employer's own careers board, then feeds, then aggregators.
function sourceRank(job: RawJob): number {
  if (job.source === "Curated") return 0;
  if (job.source === "Adzuna") return 3;
  if (["Greenhouse", "Lever", "Ashby", "SmartRecruiters"].includes(job.source)) return 1;
  return 2;
}

export type RowOptions = {
  /** Drop listings first posted more than this many days ago (unless their last date is still ahead). */
  maxAgeDays: number;
  now?: Date;
};

/** Classifies, filters, dedupes and normalizes raw jobs into rows ready for storage. */
export function toEntryLevelRows(raw: RawJob[], { maxAgeDays, now = new Date() }: RowOptions): JobUpsert[] {
  const today = now.toISOString().slice(0, 10);
  const oldestPosted = new Date(now.getTime() - maxAgeDays * 86_400_000).toISOString();
  const byId = new Map<string, JobUpsert>();
  const roles = new Set<string>();
  const ordered = raw.map((job, i) => ({ job, i })).sort((a, b) => sourceRank(a.job) - sourceRank(b.job) || a.i - b.i);
  for (const { job } of ordered) {
    if (!job.title || !job.url || !isSafeHttpUrl(job.url)) continue;
    if (isTestPosting(job) || saysNoVacancy(job.details || job.summary)) continue;
    const sector = classifySector(job);
    if (!isEntryLevel(job, sector)) continue;
    if (sector === "private" && !isIndiaOrRemote(job.location)) continue;
    const lastDate = toIsoDate(job.lastDate);
    if (lastDate && lastDate.slice(0, 10) < today) continue;
    const postedAt = toIsoDate(job.postedAt);
    // Old postings are usually filled; a notice whose last date is still ahead is open whatever its age.
    if (postedAt && postedAt < oldestPosted && !lastDate) continue;
    const url = normalizeUrl(job.url);
    const id = jobId(job, url);
    const role = roleKey(job);
    if (byId.has(id) || roles.has(role)) continue;
    roles.add(role);
    const description = cleanDescription(job.details || job.summary);
    byId.set(id, {
      id,
      title: truncate(job.title.trim(), 300),
      organization: truncate(job.organization.trim() || "Not disclosed", 200),
      location: job.location ? truncate(job.location.trim(), 200) : null,
      street_address: cleanStreetAddress(job.streetAddress),
      postal_code: cleanPostalCode(job.postalCode),
      sector,
      source: job.source,
      url,
      summary: withPay(description && truncateAtWord(description, DESCRIPTION_MAX), plausiblePay(job.pay, job.source), DESCRIPTION_MAX),
      employment_type: job.employmentType || null,
      posted_at: postedAt,
      last_date: lastDate,
      tags: deriveTags(job),
    });
  }
  return [...byId.values()];
}
