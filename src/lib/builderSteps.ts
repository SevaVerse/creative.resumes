// The builder's screens each have an address (/?step=edit), so the browser's Back button moves one screen
// and other pages can link straight into the form. No step in the address means the landing view.

export const BUILDER_STEPS = ["templates", "edit", "preview"] as const;
export type BuilderStep = (typeof BUILDER_STEPS)[number];

/** Opens the form directly, with this browser's draft if there is one. */
export const BUILDER_HREF = "/?step=edit";

export function stepFromSearch(search: string): BuilderStep | null {
  const step = new URLSearchParams(search).get("step");
  return (BUILDER_STEPS as readonly (string | null)[]).includes(step) ? (step as BuilderStep) : null;
}

/** The address for a step. Links that opened the builder (?template=, ?sample=) have done their job by then. */
export function urlForStep(href: string, step: BuilderStep | null): string {
  const url = new URL(href);
  for (const used of ["template", "sample"]) if (url.searchParams.has(used)) url.searchParams.delete(used);
  if (stepFromSearch(url.search) !== step) {
    url.searchParams.delete("step");
    if (step) url.searchParams.set("step", step);
  }
  return url.toString();
}
