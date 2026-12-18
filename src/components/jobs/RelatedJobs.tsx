import Link from "next/link";
import type { JobRow } from "@/types/database";
import { jobDetailPath } from "@/lib/jobs/seo";

const MAX_RELATED = 12;

/**
 * Other fresher listings for a landing page with only a few of its own, so a visitor (and a crawler)
 * doesn't stop at a near-empty page. Listings that share a tag with the page's own come first.
 */
export function pickRelatedJobs(own: JobRow[], all: JobRow[]): JobRow[] {
  const ownIds = new Set(own.map((j) => j.id));
  const ownTags = new Set(own.flatMap((j) => j.tags));
  const others = all.filter((j) => !ownIds.has(j.id));
  const shared = (j: JobRow) => j.tags.filter((t) => ownTags.has(t)).length;
  return others
    .map((j, i) => ({ j, i, score: shared(j) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, MAX_RELATED)
    .map(({ j }) => j);
}

export default function RelatedJobs({ jobs, heading }: { jobs: JobRow[]; heading: string }) {
  if (jobs.length === 0) return null;
  return (
    <section aria-labelledby="related-jobs" className="flex flex-col gap-3">
      <h2 id="related-jobs" className="text-lg font-semibold text-gray-900 dark:text-white">{heading}</h2>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {jobs.map((j) => (
          <li key={j.id} className="p-3 rounded-lg border border-gray-200 dark:border-neutral-800">
            <Link href={jobDetailPath(j.id)} className="font-medium text-gray-900 dark:text-white hover:underline">{j.title}</Link>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {j.organization}
              {j.location ? ` · ${j.location}` : ""}
            </p>
          </li>
        ))}
      </ul>
      <Link href="/jobs/" className="text-sm text-blue-700 dark:text-blue-300 underline">See all fresher jobs</Link>
    </section>
  );
}
