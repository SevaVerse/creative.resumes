import { fetchWithTimeout } from "../http";
import { DETAILS_MAX, stripHtml, toIsoDate, truncate } from "../text";
import type { RawJob } from "../types";

// Public Greenhouse job boards: https://developers.greenhouse.io/job-board.html (no key required).
type GreenhouseJob = {
  id: number;
  title: string;
  absolute_url: string;
  updated_at?: string;
  first_published?: string;
  location?: { name?: string };
  /** HTML-escaped job description (only with ?content=true). */
  content?: string;
};

export async function fetchGreenhouseBoard(board: string, displayName?: string): Promise<RawJob[]> {
  const res = await fetchWithTimeout(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs?content=true`, {}, 30_000);
  const body = (await res.json()) as { jobs?: GreenhouseJob[] };
  return (body.jobs ?? []).map((j) => ({
    source: "Greenhouse",
    title: j.title,
    organization: displayName || board,
    url: j.absolute_url,
    location: j.location?.name ?? null,
    postedAt: toIsoDate(j.first_published || j.updated_at),
    details: j.content ? truncate(stripHtml(j.content), DETAILS_MAX) : null,
    sector: "private" as const,
  }));
}
