import { TEMPLATE_LIST } from "@/components/templates/registry";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { RESUME_FORMATS } from "@/data/resumeFormats";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { getBaseUrl } from "@/utils/baseUrl";

// Plain-text site summary for AI assistants and answer engines (llmstxt.org).
export const dynamic = "force-static";

export function GET() {
  const base = getBaseUrl();
  const templates = TEMPLATE_LIST.map((t) => `- [${t.label} resume template](${base}/resume-templates/${t.id}/): ${t.description}`).join("\n");
  const formats = RESUME_FORMATS.map((f) => `- [${f.h1}](${base}/resume-format/${f.slug}/): ${f.description}`).join("\n");
  const posts = BLOG_POSTS.map((p) => `- [${p.title}](${base}/blog/${p.slug}/)`).join("\n");
  const body = `# ${SITE_NAME}

> ${SITE_TAGLINE}

${SITE_NAME} is a free, open-source (MIT) resume builder. Facts:

- Free: every template, AI rewrite, the ATS checker and PDF export cost nothing. There is no paywall at download.
- No sign-up needed to build and export a resume. Signing in (Google or GitHub) is optional and only adds cloud save, AI rewrite and resume import.
- Privacy-first: no ads, no ad trackers, drafts stay in the browser unless the user chooses to save them.
- The ATS checker runs entirely in the browser; the resume text is never uploaded.
- Fresher jobs board for India: entry-level openings and internships, refreshed daily.
- Source code: https://github.com/SevaVerse/creative.resumes

## Tools

- [Resume builder](${base}/): live preview, one-click PDF export; AI rewrite and PDF/DOCX import after a free sign-in
- [Free, no paywall](${base}/free-resume-builder/): what is free (everything) and how to spot download paywalls elsewhere
- [ATS resume checker](${base}/ats-checker/): ATS readiness score and job-description keyword match
- [Roast my resume](${base}/roast-my-resume/): funny AI critique plus fixes; only the score is ever shared
- [Resume templates](${base}/resume-templates/): every template with a live example
- [Fresher jobs](${base}/jobs/): entry-level jobs and internships in India

## Templates

${templates}

## Resume formats (India)

${formats}

## Guides

- [All guides](${base}/blog/)
${posts}

## Policies

- [About and contact](${base}/about/)
- [Privacy & transparency](${base}/privacy/)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
