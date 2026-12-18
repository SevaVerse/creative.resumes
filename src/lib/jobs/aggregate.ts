import "server-only";
import { getJobsConfig } from "./config";
import { buildSources, runSource, toEntryLevelRows } from "./pipeline";
import { pruneJobs, recordJobRun, upsertJobs } from "@/lib/db/jobs";
import { logger } from "@/utils/logger";

/** Fetches all configured sources, stores entry-level jobs and prunes stale ones. Runs daily. */
export async function refreshJobs() {
  const startedAt = new Date().toISOString();
  const cfg = getJobsConfig();
  const results = await Promise.all(buildSources().map(runSource));
  const rows = toEntryLevelRows(results.flatMap((r) => r.jobs), { maxAgeDays: cfg.maxAgeDays });
  const inserted = await upsertJobs(rows);
  // Listings that left their board (filled or withdrawn) are dropped after `retentionDays`. Rows from a
  // source that failed this run are kept instead, so one broken board doesn't empty its listings or stop
  // the others from being cleaned up.
  const failed = results.filter((r) => r.error);
  const pruned = await pruneJobs({ retentionDays: cfg.retentionDays, maxAgeDays: cfg.maxAgeDays, keep: failed.map((r) => r.scope) });

  const stats = {
    sources: results.map((r) => ({ source: r.source, fetched: r.jobs.length, error: r.error })),
    failedSources: failed.length,
    accepted: rows.length,
    inserted,
    pruned,
    government: rows.filter((r) => r.sector === "government").length,
    private: rows.filter((r) => r.sector === "private").length,
  };
  for (const r of results) if (r.error) logger.warn("jobs.source_failed", { source: r.source, error: r.error });
  await recordJobRun(startedAt, stats);
  logger.info("jobs.refresh_complete", { accepted: stats.accepted, inserted, pruned });
  return stats;
}
