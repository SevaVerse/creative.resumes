import { fetchWithTimeout } from "../http";
import { DETAILS_MAX, stripHtml, toIsoDate, truncate } from "../text";
import { makePay, type Pay } from "../pay";
import type { RawJob } from "../types";

// Public Ashby job boards: https://developers.ashbyhq.com/docs/public-job-posting-api (no key required).
type AshbyLocation = { location?: string; address?: { postalAddress?: { addressCountry?: string } } };
type AshbyJob = AshbyLocation & {
  title: string;
  jobUrl: string;
  employmentType?: string;
  publishedAt?: string;
  isListed?: boolean;
  isRemote?: boolean;
  descriptionPlain?: string;
  secondaryLocations?: AshbyLocation[];
  /** Present with ?includeCompensation=true when the employer publishes pay. */
  compensation?: {
    summaryComponents?: { compensationType?: string; interval?: string; currencyCode?: string | null; minValue?: number | null; maxValue?: number | null }[];
  };
};

/** The base salary component of a job's published compensation (equity and bonus are ignored). */
function salaryOf(job: AshbyJob): Pay | null {
  const salary = job.compensation?.summaryComponents?.find((c) => c.compensationType === "Salary");
  return salary ? makePay(salary.currencyCode, salary.minValue, salary.maxValue, salary.interval) : null;
}

const EMPLOYMENT_TYPES: Record<string, string> = {
  FullTime: "Full-time",
  PartTime: "Part-time",
  Intern: "Internship",
  Contract: "Contract",
  Temporary: "Temporary",
};

/** The India location of a multi-location posting if it has one, otherwise the primary location. */
function pickLocation(job: AshbyJob): string | null {
  const all = [job, ...(job.secondaryLocations ?? [])];
  const india = all.find((l) => /india/i.test(l.address?.postalAddress?.addressCountry ?? ""));
  const chosen = india ?? job;
  const country = chosen.address?.postalAddress?.addressCountry;
  const name = chosen.location ?? "";
  if (!name) return country ?? null;
  return country && !name.toLowerCase().includes(country.toLowerCase()) ? `${name}, ${country}` : name;
}

export async function fetchAshbyBoard(board: string, displayName?: string): Promise<RawJob[]> {
  const res = await fetchWithTimeout(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(board)}?includeCompensation=true`);
  const body = (await res.json()) as { jobs?: AshbyJob[] };
  return (body.jobs ?? [])
    .filter((j) => j.isListed !== false && j.title && j.jobUrl)
    .map((j) => ({
      source: "Ashby",
      title: j.title,
      organization: displayName || board,
      url: j.jobUrl,
      location: pickLocation(j),
      employmentType: (j.employmentType && EMPLOYMENT_TYPES[j.employmentType]) || null,
      summary: j.descriptionPlain ? truncate(stripHtml(j.descriptionPlain), 280) : null,
      details: j.descriptionPlain ? truncate(stripHtml(j.descriptionPlain), DETAILS_MAX) : null,
      postedAt: toIsoDate(j.publishedAt),
      pay: salaryOf(j),
      sector: "private" as const,
    }));
}
