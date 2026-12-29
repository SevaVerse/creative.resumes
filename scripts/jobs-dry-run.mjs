import { register } from "node:module";
register("./lib/ts-hooks.mjs", import.meta.url);
const { cleanStoredJob, isTestPosting, plausiblePay } = await import("../src/lib/jobs/quality.ts");
const { parsePay, stripPay } = await import("../src/lib/jobs/pay.ts");
const html = await (await fetch("https://www.securecv.co.in/jobs/")).text();
let flight = "";
for (const m of html.matchAll(/self\.__next_f\.push\((\[1,"(?:[^"\\]|\\.)*"\])\)/g)) flight += JSON.parse(m[1])[1];
const at = flight.indexOf('"jobs":[{"id"');
let i = at + 7, depth = 0, str = false;
for (const start = i; ; i++) { const c = flight[i]; if (str) { if (c === "\\") i++; else if (c === '"') str = false; } else if (c === '"') str = true; else if (c === "[" || c === "{") depth++; else if (c === "]" || c === "}") { if (--depth === 0) break; } if (i > flight.length) throw new Error("no jobs " + start); }
const jobs = JSON.parse(flight.slice(at + 7, i + 1)).map((j) => ({ ...j, tags: Array.isArray(j.tags) ? j.tags : [], summary: typeof j.summary === "string" ? j.summary : null }));
const by = {}; for (const j of jobs) by[j.source] = (by[j.source] ?? 0) + 1;
console.log("LIVE", jobs.length, JSON.stringify(by));
let test = 0, exp = 0, hid = 0, pay = 0, text = 0;
for (const j of jobs) {
  const c = cleanStoredJob(j); const p = parsePay(j.summary); if (p) pay++;
  const line = `${j.title} · ${j.organization} · ${j.source}`;
  if (!c) { if (isTestPosting(j)) { test++; console.log("TEST", line); } else { exp++; console.log("EXPERIENCE", line, "|", j.summary); } continue; }
  if (p && !plausiblePay(p)) { hid++; console.log("PAYHIDDEN", line, "|", j.summary.split(". ")[0]); }
  if (stripPay(j.summary) && !stripPay(c.summary)) { text++; console.log("TEXT", line); }
}
console.log("TOTAL test", test, "experience", exp, "pay hidden", hid, "of", pay, "text removed", text);
for (const j of jobs.slice(100)) console.log("OLDER", `${j.title} · ${j.organization} · ${j.source} | ${(j.summary ?? "-").slice(0, 170)}`);
for (const j of jobs) { const p = parsePay(j.summary); if (p && plausiblePay(p)) console.log("PAYKEPT", `${j.title} · ${j.summary.split(". ")[0]}`); }
