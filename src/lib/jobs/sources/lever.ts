import { fetchWithTimeout } from "../http";
import { DETAILS_MAX, stripHtml, toIsoDate, truncate } from "../text";
import { makePay } from "../pay";
import type { RawJob } from "../types";

// Public Lever postings API: https://github.com/lever/postings-api (no key required).
type LeverPosting = {
  id: string;
  text: string;
  hostedUrl: string;
  createdAt?: number;
  descriptionPlain?: string;
  additionalPlain?: string;
  /** Requirement and responsibility bullets ("What you'll need"), as HTML. */
  lists?: { text?: string; content?: string }[];
  /** ISO 3166-1 alpha-2, e.g. "IN". */
  country?: string;
  categories?: { location?: string; commitment?: string; team?: string };
  /** "on-site", "remote", "hybrid" or "unspecified". */
  workplaceType?: string;
  /** Optional pay range the employer chose to publish. */
  salaryRange?: { currency?: string; interval?: string; min?: number; max?: number };
};

/**
 * Lever locations are often a bare city ("Noida, UP"); name the country so the India filter can see it,
 * and say "Remote" for a fully remote India role so it is marked up as remote work.
 */
function locationOf(p: LeverPosting): string | null {
  const loc = p.categories?.location?.trim() || null;
  if (p.country?.toUpperCase() !== "IN") return loc;
  const remote = p.workplaceType === "remote" && !(loc && /\bremote\b/i.test(loc)) ? "Remote" : null;
  return [loc, remote, loc && /india/i.test(loc) ? null : "India"].filter(Boolean).join(", ");
}

export async function fetchLeverCompany(company: string, displayName?: string): Promise<RawJob[]> {
  const res = await fetchWithTimeout(`https://api.lever.co/v0/postings/${encodeURIComponent(company)}?mode=json`);
  const body = (await res.json()) as LeverPosting[];
  return (Array.isArray(body) ? body : []).map((p) => ({
    source: "Lever",
    title: p.text,
    organization: displayName || company,
    url: p.hostedUrl,
    location: locationOf(p),
    employmentType: p.categories?.commitment ?? null,
    summary: p.descriptionPlain ? truncate(stripHtml(p.descriptionPlain), 280) : null,
    details: truncate(
      stripHtml([p.descriptionPlain, ...(p.lists ?? []).flatMap((l) => [l.text, l.content]), p.additionalPlain].filter(Boolean).join(" \n ")),
      DETAILS_MAX,
    ),
    postedAt: toIsoDate(p.createdAt),
    pay: p.salaryRange ? makePay(p.salaryRange.currency, p.salaryRange.min, p.salaryRange.max, p.salaryRange.interval) : null,
    sector: "private" as const,
  }));
}
