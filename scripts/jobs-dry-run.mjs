// Dry run of the daily jobs refresh: fetches every configured source and applies the same filters as
// /api/cron/jobs, then prints what would be stored. It writes nothing and needs no database or keys
// (Adzuna and RSS feeds join in only when their environment variables are set).
//
//   node scripts/jobs-dry-run.mjs            # Node 22.6+ (older 22.x: add --experimental-strip-types)
//
// Exits non-zero when no listing at all would be stored, which means the pipeline or the network is broken.
import { register } from "node:module";
import { appendFileSync } from "node:fs";

register("./lib/ts-hooks.mjs", import.meta.url);

const { buildSources, runSources, toEntryLevelRows } = await import("../src/lib/jobs/pipeline.ts");
const { getJobsConfig } = await import("../src/lib/jobs/config.ts");
const { classifySector, isEntryLevel, isIndiaOrRemote, looksSenior } = await import("../src/lib/jobs/classify.ts");
const { isPlausiblePay, isTestPosting } = await import("../src/lib/jobs/quality.ts");
const { formatPay } = await import("../src/lib/jobs/pay.ts");
const { jobAddresses, jobPostingJsonLd, saysNoExperience } = await import("../src/lib/jobs/seo.ts");

const cfg = getJobsConfig();
const sources = buildSources();
const started = Date.now();
const results = await runSources(sources);
const rows = toEntryLevelRows(results.flatMap((r) => r.jobs), { maxAgeDays: cfg.maxAgeDays });
const seconds = ((Date.now() - started) / 1000).toFixed(1);

const accepted = new Map();
for (const row of rows) {
  const key = `${row.source}|${row.organization}`;
  accepted.set(key, (accepted.get(key) ?? 0) + 1);
}
const failed = results.filter((r) => r.error);
const fetched = results.reduce((n, r) => n + r.jobs.length, 0);
// Postings open to India that are not senior but match no entry-level signal: where to look when tuning the rules.
const inIndia = results.flatMap((r) => r.jobs).filter((j) => classifySector(j) === "government" || isIndiaOrRemote(j.location));
const nearMisses = inIndia.filter((j) => !looksSenior(j.title || "") && !isEntryLevel(j, classifySector(j)));

// What the quality rules (src/lib/jobs/quality.ts) take out, listed so that a rule that is too eager shows up.
const testPosts = results.flatMap((r) => r.jobs).filter(isTestPosting);
const hiddenPay = inIndia.filter((j) => j.pay && !isPlausiblePay(j.pay, j.source) && isEntryLevel(j, classifySector(j)));

const stateOnly = rows.filter((r) => jobAddresses(r.location).some((a) => !a.addressLocality));
const lines = [
  `## Jobs feed dry run`,
  ``,
  `- Sources: ${sources.length} (${cfg.boards.length} employer boards), failed: ${failed.length}, took ${seconds}s`,
  `- Fetched: ${fetched} postings; would store: **${rows.length}** entry-level India listings ` +
    `(${rows.filter((r) => r.sector === "government").length} government, ${rows.filter((r) => r.sector === "private").length} private)`,
  `- Pay published by the source: ${rows.filter((r) => r.summary?.startsWith("Pay: ")).length} of the listings that would be stored ` +
    `(${results.flatMap((r) => r.jobs).filter((j) => j.pay).length} of all fetched postings)`,
  `- Office address published by the source: street ${rows.filter((r) => r.street_address).length}, PIN code ` +
    `${rows.filter((r) => r.postal_code).length} of the listings that would be stored (of all fetched postings: street ` +
    `${results.flatMap((r) => r.jobs).filter((j) => j.streetAddress).length}, PIN ${results.flatMap((r) => r.jobs).filter((j) => j.postalCode).length}); ` +
    `remote: ${rows.filter((r) => /\bremote\b|work from home|\bwfh\b/i.test(`${r.location ?? ""} ${r.title}`)).length}`,
  `- Markup: ${rows.filter((r) => saysNoExperience(r)).length} listings marked "no experience needed"; ` +
    `${stateOnly.length} name only a state, marked as a region with no city` +
    (stateOnly.length ? ` (${[...new Set(stateOnly.map((r) => r.location))].slice(0, 8).join("; ")})` : ""),
  `- Rules: max age ${cfg.maxAgeDays} days, removed ${cfg.retentionDays} days after leaving their source`,
  ``,
  `| Source | Fetched | Kept | Error |`,
  `| --- | ---: | ---: | --- |`,
  ...results.map((r, i) => {
    const s = sources[i].scope;
    const kept = s.organization
      ? accepted.get(`${s.source}|${s.organization}`) ?? 0
      : [...accepted].filter(([k]) => k.startsWith(`${s.source}|`)).reduce((n, [, v]) => n + v, 0);
    return `| ${r.source} | ${r.jobs.length} | ${kept} | ${r.error ? r.error.replace(/\|/g, "/") : ""} |`;
  }),
  ``,
  `### Sample listings`,
  ``,
  ...rows.slice(0, 25).map((r) => `- ${r.title} · ${r.organization} · ${r.location ?? "location not given"} · ${r.posted_at?.slice(0, 10) ?? "no date"}${r.summary?.startsWith("Pay: ") ? ` · ${r.summary.split(". ")[0]}` : ""}`),
  ``,
  `### Taken out by the quality rules`,
  ``,
  `- Test posts skipped: ${testPosts.length}`,
  ...testPosts.slice(0, 20).map((j) => `  - ${j.title} · ${j.organization}`),
  `- Fresher listings kept with their pay hidden: ${hiddenPay.length}`,
  ...hiddenPay.slice(0, 20).map((j) => `  - ${j.title} · ${j.organization} · ${formatPay(j.pay)}`),
  ``,
  `### JobPosting markup samples`,
  ``,
  `The schema.org markup a job page would carry for a listing with an office address, one with pay, a remote one and one that names only a state (when any would be stored).`,
  ``,
  ...[
    rows.find((r) => r.postal_code || r.street_address),
    rows.find((r) => r.summary?.startsWith("Pay: ")),
    rows.find((r) => /\bremote\b/i.test(r.location ?? "")),
    stateOnly[0],
  ]
    .filter((r, i, all) => r && all.indexOf(r) === i)
    .flatMap((r) => {
      const ld = jobPostingJsonLd({ ...r, first_seen_at: new Date().toISOString(), last_seen_at: new Date().toISOString() }, "https://www.securecv.co.in", { maxAgeDays: cfg.maxAgeDays });
      const { description, ...rest } = ld;
      return ["```json", JSON.stringify({ ...rest, description: `${description.slice(0, 80)}…` }, null, 2), "```", ""];
    }),
  `### Near misses`,
  ``,
  `${inIndia.length} postings are open to India; ${nearMisses.length} of them are not senior but show no fresher signal. A sample:`,
  ``,
  ...nearMisses.slice(0, 40).map((j) => `- ${j.title} · ${j.organization} · ${j.location ?? "location not given"}`),
  ``,
];
const report = lines.join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
for (const r of failed) console.log(`::warning title=Job source failed::${r.source}: ${r.error}`);
if (rows.length === 0) {
  console.error("No listings would be stored: check the sources above.");
  process.exit(1);
}
