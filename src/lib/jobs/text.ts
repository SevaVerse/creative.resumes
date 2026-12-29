const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘",
};

export function decodeEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

export function stripHtml(input: string | null | undefined): string {
  if (!input) return "";
  return decodeEntities(
    decodeEntities(input) // some feeds double-encode their HTML
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

/** Longest description kept for classification: requirements sit well past the opening summary. */
export const DETAILS_MAX = 8000;

export function truncate(input: string, max: number): string {
  return input.length <= max ? input : `${input.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Shortens text without cutting a word: at the last full sentence when that keeps most of the length,
 * otherwise after the last whole word, with an ellipsis.
 */
export function truncateAtWord(input: string, max: number): string {
  if (input.length <= max) return input;
  const head = input.slice(0, max);
  const sentence = /^[\s\S]*[a-z0-9)][.!?](?=\s)/i.exec(input.slice(0, max + 1))?.[0];
  if (sentence && sentence.length >= max * 0.7) return sentence;
  const whole = /\s/.test(input[max]) ? head : head.replace(/\s+\S*$/, "");
  return `${whole.slice(0, max - 1).replace(/[\s,;:–-]+$/, "")}…`;
}

/** Parses a date-ish string into ISO, or null. */
export function toIsoDate(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  const d = typeof value === "number" ? new Date(value) : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}
