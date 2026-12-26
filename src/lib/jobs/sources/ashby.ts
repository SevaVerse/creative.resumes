import { fetchWithTimeout } from "../http";
import { DETAILS_MAX, stripHtml, toIsoDate, truncate } from "../text";
import { makePay, type Pay } from "../pay";
import { cleanPostalCode, cleanStreetAddress } from "../address";
import type { RawJob } from "../types";

// Public Ashby job boards: https://developers.ashbyhq.com/docs/public-job-posting-api (no key required).
// streetAddress and postalCode are not in Ashby's documented fields; they are read only when present.
type AshbyPostalAddress = { addressCountry?: string; addressLocality?: string; addressRegion?: string; streetAddress?: string; postalCode?: string };
type AshbyLocation = { location?: string; address?: { postalAddress?: AshbyPostalAddress } };
type AshbyJob = AshbyLocation & {
  title: string;
  jobUrl: string;
  employmentType?: string;
  publishedAt?: string;
  isListed?: boolean;
  isRemote?: boolean;
  /** "OnSite", "Remote" or "Hybrid" (isRemote is true for hybrid roles too, so it is not used). */
  workplaceType?: string;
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
function chooseLocation(job: AshbyJob): AshbyLocation {
  const all = [job, ...(job.secondaryLocations ?? [])];
  return all.find((l) => /india/i.test(l.address?.postalAddress?.addressCountry ?? "")) ?? job;
}

function locationText(job: AshbyJob, chosen: AshbyLocation): string | null {
  const country = chosen.address?.postalAddress?.addressCountry;
  let name = chosen.location ?? "";
  // A fully remote role says so in its location, so the listing is marked up as remote work.
  if (job.workplaceType === "Remote" && !/\bremote\b/i.test(name)) name = name ? `${name}, Remote` : "Remote";
  if (!name) return country ?? null;
  return country && !name.toLowerCase().includes(country.toLowerCase()) ? `${name}, ${country}` : name;
}

export async function fetchAshbyBoard(board: string, displayName?: string): Promise<RawJob[]> {
  const res = await fetchWithTimeout(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(board)}?includeCompensation=true`);
  const body = (await res.json()) as { jobs?: AshbyJob[] };
  return (body.jobs ?? [])
    .filter((j) => j.isListed !== false && j.title && j.jobUrl)
    .map((j) => {
      const chosen = chooseLocation(j);
      const address = chosen.address?.postalAddress;
      return {
        source: "Ashby",
        title: j.title,
        organization: displayName || board,
        url: j.jobUrl,
        location: locationText(j, chosen),
        streetAddress: cleanStreetAddress(address?.streetAddress, address?.addressLocality, address?.addressRegion),
        postalCode: /india/i.test(address?.addressCountry ?? "") ? cleanPostalCode(address?.postalCode) : null,
        employmentType: (j.employmentType && EMPLOYMENT_TYPES[j.employmentType]) || null,
        summary: j.descriptionPlain ? truncate(stripHtml(j.descriptionPlain), 280) : null,
        details: j.descriptionPlain ? truncate(stripHtml(j.descriptionPlain), DETAILS_MAX) : null,
        postedAt: toIsoDate(j.publishedAt),
        pay: salaryOf(j),
        sector: "private" as const,
      };
    });
}
