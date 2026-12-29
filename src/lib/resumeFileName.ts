/** "Priya Sharma" → "priya-sharma-resume.pdf". Names in other scripts keep the plain "resume.pdf". */
export function resumeFileName(name: string, extension: "pdf" | "docx"): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
  return slug ? `${slug}-resume.${extension}` : `resume.${extension}`;
}
