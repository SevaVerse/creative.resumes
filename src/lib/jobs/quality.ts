import { requiresExperience } from "./classify";
import { parsePay, stripPay, withPay, type Pay, type PayUnit } from "./pay";
import { truncateAtWord } from "./text";
import type { JobRow } from "@/types/database";

// Rules that keep careless postings off the board: test posts, pay that can't be right, and text that is
// about the job board and not the job. They run when jobs are fetched (pipeline.ts) and again when stored
// rows are read (db/jobs.ts), so a new rule applies as soon as it ships and not after the next refresh.
// No imports from the database or Next.js: scripts/jobs-dry-run.mjs runs them in plain Node.

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

const TEST_WORD = /^(?:test\d*|demo+\d*|dummy\d*|asdf\w*|qwerty\w*|lorem|ipsum)$/;
// Words that may stand next to a test word and still leave nothing that names a real job or employer.
const FILLER = /^(?:job|jobs|post|posts|posting|listing|opening|vacancy|role|position|title|company|organi[sz]ation|employer|client|account|pvt|ltd|private|limited|inc|llp|only|ignore|please|do|not|apply|this|is|a|the|for|my|new|sample|testing|abc|xyz|nn|\d+|[a-z])$/;

/** True when the text is made up only of test words and filler: "demoo-nn", "Test Job 2", "Demo Company". */
const isTestName = (s: string) => {
  const w = words(s);
  return w.some((x) => TEST_WORD.test(x)) && w.every((x) => TEST_WORD.test(x) || FILLER.test(x));
};

/**
 * A posting someone made to try out a job board. Real roles with these words are kept, because they always
 * name something else too: "Test Engineer", "Demo Teacher", an employer called "Test Yantra".
 */
export function isTestPosting(job: { title: string; organization: string }): boolean {
  return isTestName(job.title) || isTestName(job.organization) || /^\W*(?:test|dummy) (?:job )?posting\b/i.test(job.title);
}

const NOT_A_VACANCY = /\bnot a (?:current|live|real|actual) (?:vacancy|job|opening|position)\b/i;

/** True when the ad itself says there is no job behind it, such as an invitation to join a candidate database. */
export function saysNoVacancy(description: string | null | undefined): boolean {
  return NOT_A_VACANCY.test(description ?? "");
}

const PER_YEAR: Record<PayUnit, number> = { HOUR: 2080, DAY: 260, WEEK: 52, MONTH: 12, YEAR: 1 };
/** Below this a "yearly" figure is a monthly salary, or a stipend, that the source filed under the wrong period. */
const MIN_YEARLY_INR = 60_000;
/** Above this a job board's figure for a fresher role belongs to a senior one or has a digit too many. */
const MAX_YEARLY_INR = 1_500_000;
const MAX_SPREAD = 5;
/** An employer's own careers board: a high figure there is the employer's word (a startup's first engineers). */
const EMPLOYER_BOARDS = new Set(["Greenhouse", "Lever", "Ashby", "SmartRecruiters"]);

/**
 * Whether pay is believable for an entry-level job. Pay that fails is left out of the page and of Google's
 * markup alike; nothing is corrected, because the right figure isn't known.
 */
export function isPlausiblePay(pay: Pay, source: string): boolean {
  if (pay.max > pay.min * MAX_SPREAD) return false;
  if (pay.currency !== "INR") return true; // the limits below are for rupee salaries
  // A small monthly or hourly stipend is stated as one, so only yearly figures can be a mix-up.
  if (pay.unit === "YEAR" && pay.min < MIN_YEARLY_INR) return false;
  return EMPLOYER_BOARDS.has(source) || pay.max * PER_YEAR[pay.unit] <= MAX_YEARLY_INR;
}

export const plausiblePay = (pay: Pay | null | undefined, source: string): Pay | null => (pay && isPlausiblePay(pay, source) ? pay : null);

// A salary comparison some job boards put above the ad: "What this role pays, in context This listing pays
// 40% below the median for … Roles that do not disclose pay are not counted." It ends with that sentence,
// or where the source cut the text.
const SALARY_CONTEXT = /What this role pays, in context\b[\s\S]{0,600}?(?:Roles that do not disc[^.…]*(?:\.|…|$)|$)/gi;

/** The posting's own words, without text the job board added. Null when nothing is left. */
export function cleanDescription(text: string | null | undefined): string | null {
  return (text ?? "").replace(SALARY_CONTEXT, " ").replace(/\s+/g, " ").trim() || null;
}

/** Longest description stored and shown on a listing's own page. */
export const DESCRIPTION_MAX = 1000;
/** Length used on cards, in the feed and to sort jobs into categories. */
export const EXCERPT_MAX = 280;

/** The summary as cards and the feed show it: the pay, then the opening of the description. */
export function jobExcerpt(summary: string | null): string | null {
  return summary === null ? null : truncateAtWord(summary, EXCERPT_MAX);
}

/** Listings for the board, which is sent to the browser: the short text only, as cards show three lines. */
export const forCards = (jobs: JobRow[]): JobRow[] => jobs.map((j) => ({ ...j, summary: jobExcerpt(j.summary) }));

/**
 * Applies the rules to a stored row: null when it shouldn't be listed, otherwise the row with a clean
 * summary. Rows stored before a rule existed stay in the database until the refresh removes them.
 */
export function cleanStoredJob(job: JobRow): JobRow | null {
  if (isTestPosting(job)) return null;
  if (!job.summary) return job;
  const text = cleanDescription(stripPay(job.summary));
  if (saysNoVacancy(text)) return null;
  if (job.sector === "private" && requiresExperience(text ?? "")) return null;
  // Older rows were cut mid-word at a fixed length ("Roles that do not discl…").
  const tidy = text && /\S…$/.test(text) && text.length <= 300 ? text.replace(/\s+\S*…$/, "…") : text;
  return { ...job, summary: withPay(tidy, plausiblePay(parsePay(job.summary), job.source), DESCRIPTION_MAX) };
}
