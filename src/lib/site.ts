import { TEMPLATE_COUNT } from "@/components/templates/registry";

// Site-wide constants shared by metadata, structured data and copy, so counts never drift.

export const SITE_NAME = "SecureCV";

/** Number of resume templates; defined once in the template registry. */
export { TEMPLATE_COUNT };

/**
 * Default link-preview picture (1200x630), drawn by scripts/generate-share-card.py. Give the file a
 * new name when it changes: chat apps cache previews by image URL.
 */
export const SHARE_IMAGE = {
  url: "/share-card.png",
  width: 1200,
  height: 630,
  alt: "SecureCV: build your resume free. No sign-up, no paywall, PDF download.",
  type: "image/png",
};

export const SITE_TAGLINE = `Free AI resume builder with ${TEMPLATE_COUNT} templates, an ATS checker and fresher jobs — privacy-first, no sign-up to build or download, no paywall.`;
