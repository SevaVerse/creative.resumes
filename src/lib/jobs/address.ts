// Street address and PIN code as a job board itself published them. Only structured fields from a
// board's API are used; nothing is looked up, guessed or filled in, since made-up addresses in the
// JobPosting markup could cost the listings their place in Google for Jobs.

/** An Indian PIN code (six digits, not starting with 0), or null. "560 100" is read as "560100". */
export function cleanPostalCode(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const digits = String(value).replace(/\s+/g, "");
  return /^[1-9]\d{5}$/.test(digits) ? digits : null;
}

/**
 * A street address line, or null when it is missing, too short to be one, or only repeats the city,
 * state or country (some boards copy the city into the address field).
 */
export function cleanStreetAddress(value: unknown, ...notThese: (string | null | undefined)[]): string | null {
  if (typeof value !== "string") return null;
  const street = value.replace(/\s+/g, " ").replace(/^[\s,]+|[\s,]+$/g, "").trim();
  if (street.length < 4 || street.length > 200 || !/[a-z]/i.test(street)) return null;
  const same = (s: string | null | undefined) => !!s && s.trim().toLowerCase() === street.toLowerCase();
  if (/^(india|remote)$/i.test(street) || notThese.some(same)) return null;
  return street;
}
