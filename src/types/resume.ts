// Shared resume data shapes used by the builder, templates, and PDF export.

export type ExperienceItem = {
  company: string;
  title: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  details: string;
};

export type SkillItem = { name: string; level: number };

/** One printed line such as "Languages known: English, Hindi". The visitor picks the label. */
export type PersonalDetail = { label: string; value: string };

export type Declaration = { text: string; place: string; date: string };

export type ResumeData = {
  name: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
  summary: string;
  experiences: ExperienceItem[];
  education: string;
  skills: SkillItem[];
  certifications?: string;
  projects?: string;
  profilePictureUrl?: string;
  /** Optional sections some Indian employers ask for. Empty or null unless the visitor adds them. */
  personalDetails?: PersonalDetail[];
  declaration?: Declaration | null;
};

export const TEMPLATE_IDS = [
  "minimalist",
  "onyx",
  "awesomecv",
  "subtleelegant",
  "campus",
  "modern",
  "atsclassic",
  "executive",
  "nordic",
  "aurora",
  "timeline",
  "developer",
  "horizon",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === "string" && (TEMPLATE_IDS as readonly string[]).includes(value);
}

/**
 * Samples that open in the builder at /?sample=<id>. Their content is in src/data/editableSamples.ts;
 * the ids live here so the usage counts can check one without loading that content.
 */
export const SAMPLE_IDS = [
  "bcom-accounts",
  "bcom-audit",
  "bcom-banking",
  "gov-office",
  "gov-research",
  "gov-teacher",
] as const;

export type SampleId = (typeof SAMPLE_IDS)[number];

export function isSampleId(value: unknown): value is SampleId {
  return typeof value === "string" && (SAMPLE_IDS as readonly string[]).includes(value);
}
