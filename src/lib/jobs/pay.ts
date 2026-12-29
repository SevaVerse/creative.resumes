// Pay as posted by the employer or job board. Only structured figures from a source's API are used
// (never guessed or predicted). The pay is stored as the first sentence of the listing's summary, so it
// is shown on the page exactly as it appears in the JobPosting baseSalary markup, with no schema change.

import { truncateAtWord } from "./text";

export type PayUnit = "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR";

export type Pay = { currency: string; min: number; max: number; unit: PayUnit };

const UNIT_WORDS: Record<PayUnit, string> = {
  HOUR: "an hour",
  DAY: "a day",
  WEEK: "a week",
  MONTH: "a month",
  YEAR: "a year",
};

/** Maps a source's pay interval ("1 YEAR", "per-month-salary", "annual") to a schema.org unit. */
export function payUnit(interval: string | null | undefined): PayUnit | null {
  const t = (interval ?? "").toLowerCase();
  if (/year|annual|annum/.test(t)) return "YEAR";
  if (/month/.test(t)) return "MONTH";
  if (/week/.test(t)) return "WEEK";
  if (/day|daily/.test(t)) return "DAY";
  if (/hour/.test(t)) return "HOUR";
  return null;
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v.replace(/,/g, "")) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Builds a pay range from raw source values, or null when anything is missing. See isPlausiblePay in quality.ts. */
export function makePay(currency: unknown, min: unknown, max: unknown, interval: string | null | undefined): Pay | null {
  const code = typeof currency === "string" ? currency.trim().toUpperCase() : "";
  const unit = payUnit(interval);
  if (!/^[A-Z]{3}$/.test(code) || !unit) return null;
  const lo = num(min) ?? num(max);
  const hi = num(max) ?? num(min);
  if (lo === null || hi === null) return null;
  return { currency: code, min: Math.round(Math.min(lo, hi)), max: Math.round(Math.max(lo, hi)), unit };
}

const groupDigits = (n: number, currency: string) => n.toLocaleString(currency === "INR" ? "en-IN" : "en-US");

/** "Pay: INR 4,00,000–6,00,000 a year." */
export function formatPay(pay: Pay): string {
  const range = pay.max !== pay.min ? `${groupDigits(pay.min, pay.currency)}–${groupDigits(pay.max, pay.currency)}` : groupDigits(pay.min, pay.currency);
  return `Pay: ${pay.currency} ${range} ${UNIT_WORDS[pay.unit]}.`;
}

const PAY_PREFIX = /^Pay: ([A-Z]{3}) ([\d,]+)(?:–([\d,]+))? (an hour|a day|a week|a month|a year)\.\s*/;

/** Reads the pay sentence that withPay() put at the start of a summary. */
export function parsePay(summary: string | null | undefined): Pay | null {
  const m = summary ? PAY_PREFIX.exec(summary) : null;
  if (!m) return null;
  const unit = (Object.keys(UNIT_WORDS) as PayUnit[]).find((u) => UNIT_WORDS[u] === m[4]);
  return unit ? makePay(m[1], m[2], m[3] ?? m[2], unit) : null;
}

/** The summary without its leading pay sentence. */
export function stripPay(summary: string | null | undefined): string | null {
  if (!summary) return null;
  return summary.replace(PAY_PREFIX, "").trim() || null;
}

/** Puts the pay sentence in front of the summary, keeping the whole within `max` characters. */
export function withPay(summary: string | null | undefined, pay: Pay | null | undefined, max: number): string | null {
  if (!pay) return summary || null;
  const head = formatPay(pay);
  if (!summary) return head;
  const room = max - head.length - 1;
  if (room < 20) return head;
  return `${head} ${truncateAtWord(summary, room)}`;
}
