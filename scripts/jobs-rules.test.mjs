// Checks the listing rules against real postings that got through before they existed (Dec 2026), next to
// look-alikes that must stay.   node --test scripts/jobs-rules.test.mjs   (Node 22.6+)
import { register } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";

register("./lib/ts-hooks.mjs", import.meta.url);

const { cleanDescription, cleanStoredJob, isPlausiblePay, isTestPosting } = await import("../src/lib/jobs/quality.ts");
const { requiresExperience } = await import("../src/lib/jobs/classify.ts");
const { toEntryLevelRows } = await import("../src/lib/jobs/pipeline.ts");
const { jobAddresses, jobDescription, jobPostingJsonLd } = await import("../src/lib/jobs/seo.ts");
const { truncateAtWord } = await import("../src/lib/jobs/text.ts");

const NOW = new Date("2026-12-29T02:00:00Z");
const raw = (over) => ({
  source: "Adzuna", title: "Sales Executive", organization: "Acme", url: `https://example.com/${encodeURIComponent(over.title ?? "x")}`,
  location: "Pune, Maharashtra", postedAt: "2026-12-28T00:00:00Z", trustedEntryLevel: true, summary: "Freshers welcome.", ...over,
});
const stored = (over) => ({
  id: "0".repeat(24), title: "Sales Executive", organization: "Acme", location: "Pune, Maharashtra", street_address: null, postal_code: null,
  sector: "private", source: "Adzuna", url: "https://example.com/1", summary: "Freshers welcome.", employment_type: null,
  posted_at: "2026-12-28T00:00:00Z", last_date: null, tags: [], first_seen_at: "2026-12-28T00:00:00Z", last_seen_at: "2026-12-29T00:00:00Z", ...over,
});
const inr = (min, max = min, unit = "YEAR") => ({ currency: "INR", min, max, unit });
const store = (jobs) => toEntryLevelRows(jobs, { maxAgeDays: 30, now: NOW });

test("test posts are rejected", () => {
  for (const [title, organization] of [
    ["demoo-nn", "Test"], ["demoo-nn", "Acme"], ["Test Job 2", "Acme"], ["Sales Executive", "Demo Company"], ["TEST - please ignore", "Acme"], ["Test posting: Software Engineer", "Acme"],
  ]) assert.equal(isTestPosting({ title, organization }), true, `${title} · ${organization}`);
});

test("real jobs with the same words stay", () => {
  for (const [title, organization] of [
    ["Test Engineer", "Acme"], ["Software Testing Intern", "Acme"], ["Demo Teacher", "Acme"], ["QA Tester", "Test Yantra"], ["Lab Test Assistant", "Acme"],
    ["Product Demo Executive", "Acme"], ["Testing", "Acme"], ["Intern", "CSC"], ["Associate", "Varun Beverages"], ["Sample Collection Trainee", "Acme"], ["Trainee", "ABC Company"],
  ]) assert.equal(isTestPosting({ title, organization }), false, `${title} · ${organization}`);
});

test("an ad that says it is not a vacancy is not listed", () => {
  const summary = "Before you apply: this is not a current vacancy This is an open invitation to join the Versatile Club Talent Network, our candidate database.";
  assert.equal(store([raw({ summary })]).length, 0);
  assert.equal(cleanStoredJob(stored({ summary: `Pay: INR 50,000 a year. ${summary}` })), null);
  assert.equal(store([raw({ summary: "Freshers welcome. This is not a desk job." })]).length, 1);
});

test("implausible pay is hidden and believable pay stays", () => {
  for (const pay of [
    inr(3_600, 420_000), inr(1_200_000, 3_600_000), inr(20_000, 200_000), inr(820, 300_000), inr(25_000, 35_000), inr(10_000, 100_000), inr(3_600_000), inr(720_000, 1_728_000),
  ]) assert.equal(isPlausiblePay(pay, "Adzuna"), false, JSON.stringify(pay));
  for (const pay of [
    inr(100_000, 200_000), inr(72_000), inr(500_000, 1_500_000), inr(240_000, 600_000), inr(5_000, 5_000, "MONTH"), inr(3_000, 4_000, "MONTH"), { currency: "USD", min: 20_000, max: 40_000, unit: "YEAR" },
  ]) assert.equal(isPlausiblePay(pay, "Adzuna"), true, JSON.stringify(pay));
  // An employer's own figure can be high ("Software Engineer I", AiPrise), but a yearly ₹20,000 is still a mix-up.
  assert.equal(isPlausiblePay(inr(1_500_000, 3_000_000), "Ashby"), true);
  assert.equal(isPlausiblePay(inr(20_000), "Ashby"), false);
});

test("the page and Google's markup agree on pay", () => {
  for (const [pay, shown] of [[inr(3_600, 420_000), false], [inr(240_000, 360_000), true]]) {
    const [row] = store([raw({ pay })]);
    assert.equal(row.summary.startsWith("Pay: "), shown);
    assert.equal("baseSalary" in jobPostingJsonLd({ ...stored({}), ...row }, "https://example.com", { maxAgeDays: 30 }), shown);
  }
  // The same rows as they were stored before the rule.
  const old = cleanStoredJob(stored({ summary: "Pay: INR 3,600–4,20,000 a year. WE ARE HIRING freshers." }));
  assert.equal(old.summary, "WE ARE HIRING freshers.");
  assert.equal("baseSalary" in jobPostingJsonLd(old, "https://example.com", { maxAgeDays: 30 }), false);
  assert.equal(cleanStoredJob(stored({ summary: "Pay: INR 2,40,000–3,60,000 a year. Freshers welcome." })).summary, "Pay: INR 2,40,000–3,60,000 a year. Freshers welcome.");
});

test("a job board's salary comparison is not a description", () => {
  const cut = "What this role pays, in context This listing pays 40% below the median for Backend Developer roles in India, which sits at ₹4.9L a year . 25th pct ₹4.8L75th pct ₹4.9L Median of 5 other live Backend Developer listings in India on this board that state pay. Roles that do not discl…";
  assert.equal(cleanDescription(cut), null);
  assert.equal(cleanDescription(cut.replace("discl…", "disclose pay are not counted. Build APIs in Node.")), "Build APIs in Node.");
  assert.equal(cleanStoredJob(stored({ summary: cut })).summary, null);
});

test("experience ranges are read, with or without the dash", () => {
  for (const text of ["Job Type: Full-time Experience: 2 5 years Key Responsibilities", "Experience: 2–5 Years Reporting To: QA Manager", "2-4 yrs of experience", "Experience: 3 5 years", "Experience: 3+ years"])
    assert.equal(requiresExperience(text), true, text);
  for (const text of [
    "Experience: 0-5 years experience in buffing", "Experience: 1 -5 years experience (Freshers /Exp.)", "Experience: 0–2 years", "Experience: 0 2 years", "Experience: 1-3 years", "Experience: 2-3 years",
    "Experience: 2-5 years, freshers can also apply", "Freshers (or) 6 months to 2 years experience", "minimum 18 years",
  ]) assert.equal(requiresExperience(text), false, text);
});

test("descriptions are longer and never cut a word", () => {
  assert.equal(truncateAtWord("short", 10), "short");
  assert.equal(truncateAtWord("alpha beta gamma", 12), "alpha beta…");
  assert.equal(truncateAtWord("One two three. Four", 16), "One two three.");
  const details = `${"We build tools for schools. ".repeat(20)}You will call customers and keep records. ${"More about us, ".repeat(80)}`;
  const [row] = store([raw({ details, summary: details.slice(0, 279) + "…" })]);
  assert.ok(row.summary.includes("You will call customers"));
  assert.ok(row.summary.length <= 1000);
  assert.ok(details.startsWith(row.summary.replace(/…$/, "")));
  assert.equal(cleanStoredJob(stored({ summary: "Freshers wanted for our Pune off…" })).summary, "Freshers wanted for our Pune…");
});

test("a listing found on a job board doesn't promise the official website", () => {
  assert.match(jobDescription(stored({})), /apply through Adzuna\.$/);
  assert.match(jobDescription(stored({ source: "Lever" })), /apply on the official website\.$/);
});

// Search Console, Jan 2 2027: "monthsOfExperience must be positive", and states filed as cities.
const markup = (over) => jobPostingJsonLd(stored(over), "https://example.com", { maxAgeDays: 30 });

test("no experience needed is marked as Google asks, never as 0 months", () => {
  assert.equal(markup({ title: "Graduate Trainee" }).experienceRequirements, "no requirements");
  assert.equal(markup({ summary: "Open to freshers." }).experienceRequirements, "no requirements");
  assert.equal("experienceRequirements" in markup({ title: "Sales Executive", summary: "1-3 years in sales." }), false);
  assert.doesNotMatch(JSON.stringify(markup({ title: "Graduate Trainee" })), /monthsOfExperience/);
});

test("a location that names only a state goes in addressRegion, with no city", () => {
  const place = (location) => jobAddresses(location).map(({ addressLocality, addressRegion }) => [addressLocality, addressRegion]);
  assert.deepEqual(place("Maharashtra, India"), [[undefined, "Maharashtra"]]);
  assert.deepEqual(place("Haryana, India"), [[undefined, "Haryana"]]);
  assert.deepEqual(place("Goa, India"), [[undefined, "Goa"]]);
  assert.deepEqual(place("Jammu and Kashmir, India"), [[undefined, "Jammu and Kashmir"]]);
  assert.deepEqual(place("Karnataka; Tamil Nadu"), [[undefined, "Karnataka"], [undefined, "Tamil Nadu"]]);
  // Cities keep their state, territories that are also cities stay cities, and a state isn't repeated.
  assert.deepEqual(place("Pune, Maharashtra, India"), [["Pune", "Maharashtra"]]);
  assert.deepEqual(place("Panaji, Goa"), [["Panaji", "Goa"]]);
  assert.deepEqual(place("Srinagar, Jammu & Kashmir"), [["Srinagar", "Jammu and Kashmir"]]);
  assert.deepEqual(place("Delhi, India"), [["New Delhi", "Delhi"]]);
  assert.deepEqual(place("Chandigarh"), [["Chandigarh", "Chandigarh"]]);
  assert.deepEqual(place("Pune / Maharashtra"), [["Pune", "Maharashtra"]]);
  assert.deepEqual(place("Nanded, Maharashtra"), [["Nanded", "Maharashtra"]]);
  // Only "India": nothing is guessed, so the country alone stays.
  assert.deepEqual(place("India"), []);
  assert.deepEqual(markup({ location: "India" }).jobLocation, [{ "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "IN" } }]);
  assert.deepEqual(markup({ location: "Haryana, India" }).jobLocation[0].address, { "@type": "PostalAddress", addressRegion: "Haryana", addressCountry: "IN" });
});
