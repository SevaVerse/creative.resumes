import { isSampleId, type SampleId } from "@/types/resume";

// The steps counted between opening the builder and downloading a resume. Shared by the browser
// helper and /api/analytics, so the server stores only what is defined here, whatever a client sends.

export const FUNNEL_STEPS = [
  "builder_open",
  "template_select",
  "first_field",
  "preview_open",
  "pdf_download",
  "word_download",
  "sign_in_press",
  // A ready-made sample was opened, and an edited copy of one was downloaded (PDF or Word).
  "sample_open",
  "sample_download",
] as const;

export type FunnelStep = (typeof FUNNEL_STEPS)[number];
export type FunnelMetadata = { landing: string; device: "phone" | "desktop"; sample?: SampleId };

export function isFunnelStep(value: unknown): value is FunnelStep {
  return typeof value === "string" && (FUNNEL_STEPS as readonly string[]).includes(value);
}

// First path segments a visit can start on. Anything else is stored as "other".
const SECTIONS = new Set([
  "about",
  "ats-checker",
  "blog",
  "free-resume-builder",
  "jobs",
  "privacy",
  "resume-format",
  "resume-templates",
  "roast-my-resume",
]);

/**
 * The page a visit started on, reduced to a section and one page name: "/resume-format/biodata/".
 * Shared-resume links (/r/<id>) keep only "/r/", because the id points at one person's resume, and a
 * job listing keeps only "/jobs/listing/".
 */
export function landingPage(path: unknown): string {
  if (typeof path !== "string") return "other";
  const [section, page] = path.split(/[?#]/)[0].split("/").filter(Boolean);
  if (!section) return "/";
  if (section === "r") return "/r/";
  if (!SECTIONS.has(section)) return "other";
  return page && /^[a-z0-9-]{1,60}$/.test(page) ? `/${section}/${page}/` : `/${section}/`;
}

/** Keeps the known values and drops everything else a client may have sent. */
export function funnelMetadata(value: { landing?: unknown; device?: unknown; sample?: unknown }): FunnelMetadata {
  return {
    landing: landingPage(value.landing),
    device: value.device === "phone" ? "phone" : "desktop",
    ...(isSampleId(value.sample) ? { sample: value.sample } : {}),
  };
}
