import type { JobSector } from "@/types/database";
import type { RawJob } from "./types";

// Heuristics for "entry level / fresher" roles. Tuned to favour precision:
// a role must match an entry-level signal AND must not look senior.

const ENTRY_SIGNALS = [
  /\bfreshers?\b/i,
  /\bentry[\s-]?level\b/i,
  /\bgraduate (?:trainee|engineer|apprentice|program(?:me)?)\b/i,
  /\b(?:management|engineer(?:ing)?|technical|executive|officer|apprentice) trainee\b/i,
  /\btrainee\b/i,
  /\bapprentice(?:ship)?\b/i,
  /\bintern(?:ship)?s?\b/i,
  /\bnew[\s-]?grad(?:uate)?s?\b/i,
  /\bcampus (?:hire|hiring|recruit\w*)\b/i,
  /\bjunior\b|\bjr\.?\s/i,
  /\bassociate (?:software|engineer|developer|analyst|consultant)\b/i,
  /\b(?:engineer|developer|analyst)\s*(?:-|–)?\s*i\b(?!i)/i, // "Software Engineer I"
  /\b(?:sde|swe)\s*(?:-|–)?\s*(?:1|i)\b(?!i)/i, // "SDE-1", "SWE I"
  /\b[0-2]\s*(?:-|–|to)\s*[12]\s*(?:years?|yrs?)\b/i, // "0-2 years", "1 to 2 yrs"
  /\b(?:up\s*to|upto|max(?:imum)?)\s*[12]\s*(?:years?|yrs?)\b/i,
  /\b[0-2]\s*\+?\s*(?:years?|yrs?)\.?\s+(?:of\s+)?(?:relevant\s+|work\s+)?(?:experience|exp)\b/i, // "1 year experience", "2+ yrs exp"
  /\bno (?:prior )?experience (?:required|needed)\b/i,
  /\bgraduates?\b/i, // "Graduate Software Engineer", "2026 Graduates"
  /\bearly[\s-]?career\b/i,
  /\buniversity (?:grad(?:uate)?s?|hire|hiring|recruit\w*)\b/i,
  /\b(?:class|batch) of 20\d\d\b|\b20\d\d (?:batch|pass[\s-]?outs?|grads?)\b/i,
];

// Signals strong enough to trust anywhere in a full job description. Broad title words such as
// "graduate" or "intern" are left out: descriptions use them about degrees and teammates.
const DESCRIPTION_ENTRY_SIGNALS = [
  /\bfreshers?\b/i,
  /\bentry[\s-]?level (?:role|position|job|opening|candidates?)\b/i,
  /\bnew[\s-]?grads?\b|\brecent (?:college )?graduates?\b|\bgraduate trainee\b/i,
  /\bfinal[\s-]year students?\b|\b20\d\d (?:batch|pass[\s-]?outs?)\b/i,
  /\b[0-2]\s*(?:-|–|to)\s*[12]\s*(?:years?|yrs?)\b/i,
  /\b(?:up\s*to|upto|max(?:imum)?)\s*[12]\s*(?:years?|yrs?)\b/i,
  /\b[0-2]\s*\+?\s*(?:years?|yrs?)\.?\s+(?:of\s+)?(?:relevant\s+|work\s+|professional\s+)?(?:experience|exp)\b/i,
  /\bno (?:prior )?(?:work )?experience (?:is )?(?:required|needed)\b/i,
];

const SENIOR_SIGNALS = [
  /\bsenior\b|\bsr\.?\s/i,
  /\blead\b|\bprincipal\b|\bstaff\b|\barchitect\b/i,
  /\bmanager\b|\bdirector\b|\bhead of\b|\bvp\b|\bvice president\b|\bchief\b/i,
  /\b(?:[3-9]|1\d)\s*\+?\s*(?:-|–|to)?\s*\d*\s*(?:years?|yrs?)\b/i,
  // Levelled titles above the first rung: "Software Engineer II", "SDE 3", "Analyst III".
  /\b(?:engineer|developer|analyst|sde|swe|associate)\s*(?:-|–)?\s*(?:ii|iii|iv|[2-5])\b/i,
  /\bexperienced\b|\bpostdoc/i,
];

// Government recruitment notices rarely say "fresher"; instead they name exams/posts.
const GOVT_RECRUITMENT_SIGNALS = [
  /\brecruit(?:ment)?\b/i, /\bvacanc(?:y|ies)\b/i, /\bapprentice/i, /\bnotification\b/i,
  /\badvertisement\b/i, /\bexamination\b|\bexam\b/i, /\bposts?\b/i, /\bwalk[\s-]?in\b/i,
];

const GOVT_ORG = /\b(?:govt|government|ministry|department of|public sector|psu|railways?|rrb|municipal|nagar nigam|commission|upsc|ssc|ibps|rbi|sbi|nabard|sebi|drdo|isro|barc|bsnl|ongc|ntpc|bhel|sail|gail|iocl|hpcl|bpcl|aiims|nhm|indian (?:army|navy|air force|post|oil|bank)|india post|high court|district court|police|cpsu|central university|kendriya|navodaya|state bank|bank of (?:india|baroda|maharashtra)|punjab national|canara bank|union bank|ministry of)\b/i;

const INDIA_LOCATION = /\b(?:india|bengaluru|bangalore|mumbai|delhi|new delhi|ncr|gurgaon|gurugram|noida|hyderabad|chennai|pune|kolkata|ahmedabad|jaipur|kochi|cochin|chandigarh|indore|coimbatore|thiruvananthapuram|trivandrum|lucknow|bhubaneswar|nagpur|vadodara|visakhapatnam|mysuru|mysore)\b/i;
// Location words that don't name a country; a "remote" posting made only of these is open to India.
const UNRESTRICTED_REMOTE = /\b(?:remote|anywhere|worldwide|global|work from home|wfh|apac|asia(?: pacific)?|hybrid)\b/gi;

// Job ads that say outright they want experienced people, even when a source tags them "fresher".
const NOT_ENTRY_PHRASES = /\bnot an? (?:entry[\s-]?level|fresher)\b|\bfreshers? (?:need|should) not apply\b|\bno freshers\b/i;
// "3+ years of experience", "2-4 yrs relevant experience", "up to 2 years of experience" (the last is fine).
const YEARS_OF_EXPERIENCE = /(up\s*to\s+|upto\s+|max(?:imum)?\s+)?(?:(\d{1,2})\s*(?:-|–|to)\s*)?(\d{1,2})\s*\+?\s*(?:years?|yrs?)\.?\s+(?:of\s+)?(?:relevant\s+|professional\s+|work\s+|industry\s+|hands[\s-]on\s+)?(?:experience|exp)\b/gi;
// "Experience: 2-4 years", "Experience required: 3+ yrs".
const EXPERIENCE_LABEL = /\bexp(?:erience)?(?:\s+(?:required|needed))?\s*[:\-–]\s*(?:minimum\s+|min\.?\s+)?(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*)?(?:years?|yrs?)\b/gi;
// "Experience: 2-5 years", and "Experience: 2 5 years" from sources that drop the dash.
const EXPERIENCE_RANGE = /\bexp(?:erience)?(?:\s+(?:required|needed))?\s*[:\-–]\s*(\d{1,2})\s*(?:-|–|to|\s)\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b/gi;
// "minimum 2 years", "at least 3 years" (ages such as "minimum 18 years" are above the cap below).
const MINIMUM_YEARS = /\b(?:minimum|min\.?|at\s*least|atleast)\s+(?:of\s+)?(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b/gi;

// Up to two years still counts as fresher-friendly ("0-2 years", "minimum 2 years"); three or more does not.
const isExperiencedMinimum = (years: number) => years >= 3 && years <= 15;
// A range from two years up to four or more ("2-5 years") is for someone with experience, unless the ad
// also invites freshers. "0-5 years", "1-3 years" and "2-3 years" stay.
const isExperiencedRange = (from: string | undefined, to: string, text: string) =>
  from !== undefined && Number(from) >= 2 && Number(to) >= 4 && Number(to) <= 15 && !/\bfreshers?\b/i.test(text);

/** True when a job's description asks for three or more years of experience or says it is not entry level. */
export function requiresExperience(text: string): boolean {
  if (!text) return false;
  if (NOT_ENTRY_PHRASES.test(text)) return true;
  for (const m of text.matchAll(YEARS_OF_EXPERIENCE)) {
    if (m[1]) continue; // "up to N years" is a ceiling, not a requirement
    if (isExperiencedMinimum(Number(m[2] ?? m[3])) || isExperiencedRange(m[2], m[3], text)) return true;
  }
  for (const m of text.matchAll(EXPERIENCE_LABEL)) {
    if (isExperiencedMinimum(Number(m[1]))) return true;
  }
  for (const m of text.matchAll(EXPERIENCE_RANGE)) {
    if (isExperiencedRange(m[1], m[2], text)) return true;
  }
  for (const m of text.matchAll(MINIMUM_YEARS)) {
    if (isExperiencedMinimum(Number(m[1]))) return true;
  }
  return false;
}

export function looksSenior(text: string): boolean {
  // Some ATS titles use underscores as separators ("IN_RBAI_Senior Engineer"), which hide words from \b.
  const normalized = text.replace(/_/g, " ");
  return SENIOR_SIGNALS.some((re) => re.test(normalized));
}

export function isEntryLevel(job: RawJob, sector: JobSector): boolean {
  const title = job.title || "";
  if (looksSenior(title)) return false;
  const description = `${job.summary ?? ""} ${job.details ?? ""}`;
  // Applies to trusted sources too: a "fresher" search can still return ads that want experience.
  if (requiresExperience(description)) return false;
  if (job.trustedEntryLevel) return true;
  const haystack = `${title} ${job.employmentType ?? ""} ${job.summary ?? ""}`;
  if (ENTRY_SIGNALS.some((re) => re.test(haystack))) return true;
  // "0-2 years", "freshers welcome" and the like usually sit in the requirements, past the summary.
  if (job.details && DESCRIPTION_ENTRY_SIGNALS.some((re) => re.test(job.details ?? ""))) return true;
  // Most government notices are open to fresh graduates via exams.
  return sector === "government" && GOVT_RECRUITMENT_SIGNALS.some((re) => re.test(title));
}

// Recruiting bodies whose name alone in a title marks a government notice ("RRB NTPC 2026", "IBPS PO").
const GOVT_EXAM_TITLE = /\b(?:upsc|ssc|ibps|rrb|psc|agniveer|sarkari)\b/i;
const UNDISCLOSED_ORG = /^\s*$|not disclosed|confidential/i;

/**
 * Government when the source says so, or when the hiring organization is a government body. The title
 * alone is not enough: private firms post titles like "Railway Signalling Engineer" or "Department of
 * Water Projects", so it only counts for exam names when the employer isn't named.
 */
export function classifySector(job: RawJob): JobSector {
  if (job.sector) return job.sector;
  if (GOVT_ORG.test(job.organization)) return "government";
  return UNDISCLOSED_ORG.test(job.organization) && GOVT_EXAM_TITLE.test(job.title) ? "government" : "private";
}

export function isIndiaOrRemote(location?: string | null): boolean {
  if (!location) return true; // many govt feeds omit location; they are India-only sources
  if (INDIA_LOCATION.test(location)) return true;
  // "Remote" alone is fine; "Remote - US" or "San Francisco; Remote" is not open to India.
  return /\bremote\b/i.test(location) && !/[a-z]/i.test(location.replace(UNRESTRICTED_REMOTE, ""));
}

const TAG_RULES: [string, RegExp][] = [
  ["Internship", /\bintern(?:ship)?s?\b/i],
  ["Apprenticeship", /\bapprentice/i],
  ["Trainee", /\btrainee\b/i],
  ["Remote", /\bremote\b|\bwork from home\b|\bwfh\b/i],
  ["Engineering", /\bengineer|developer|software|sde\b/i],
  ["Data", /\bdata\b|\banalyst\b|\banalytics\b/i],
  ["Banking", /\bbank|ibps|rbi|sbi\b/i],
  ["Railways", /\brailway|rrb\b/i],
  ["Defence", /\barmy|navy|air force|defence|defense|drdo\b/i],
  ["Teaching", /\bteacher|faculty|lecturer|tgt|pgt\b/i],
  ["Healthcare", /\bnurse|medical|pharmac|aiims|health\b/i],
];

export function deriveTags(job: RawJob): string[] {
  const text = `${job.title} ${job.organization} ${job.location ?? ""} ${job.employmentType ?? ""}`;
  return TAG_RULES.filter(([, re]) => re.test(text)).map(([tag]) => tag).slice(0, 4);
}
