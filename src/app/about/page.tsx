import type { Metadata } from "next";
import Link from "next/link";
import { BUILDER_HREF } from "@/lib/builderSteps";
import { breadcrumbJsonLd, jsonLd } from "@/lib/jobs/seo";
import { SHARE_IMAGE, TEMPLATE_COUNT } from "@/lib/site";
import { getBaseUrl } from "@/utils/baseUrl";

const title = "About SecureCV and How to Contact Us";
const description = "Who makes SecureCV, how a free resume builder pays its way, where the fresher jobs come from, and how to write to us.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about/" },
  openGraph: { title, description, url: "/about/", type: "website", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
};

const H2 = "text-xl font-bold text-gray-900 dark:text-white";
const A = "text-blue-700 dark:text-blue-300 underline";

export default function AboutPage() {
  const structured = breadcrumbJsonLd(getBaseUrl(), [
    { name: "Home", path: "/" },
    { name: "About", path: "/about/" },
  ]);
  return (
    <div className="relative min-h-screen w-full bg-white dark:bg-black flex flex-col items-center py-8 px-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <main className="w-full max-w-3xl flex flex-col gap-8 text-gray-700 dark:text-gray-300">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-500 dark:text-gray-400">
          <Link href="/" className="hover:underline">Home</Link> › About
        </nav>
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">About SecureCV</h1>
          <p className="text-lg">
            SecureCV helps students and freshers in India make a resume and find a first job, for free. It has {TEMPLATE_COUNT} templates,
            ready-made samples, an ATS checker and a jobs board that is refreshed every day. Making and downloading a resume needs no
            sign-up. Importing one, AI rewrite and saving to an account need a free sign-in.
          </p>
        </header>
        <section className="flex flex-col gap-2">
          <h2 className={H2}>Who makes it</h2>
          <p>
            SecureCV is an independent project made by Seva. The code is open source, so anyone can read how it works or
            suggest a change on <a href="https://github.com/SevaVerse/creative.resumes" target="_blank" rel="noopener noreferrer" className={A}>GitHub</a>.
            It is not a recruitment agency: it doesn&apos;t hire for companies, and it never charges for a job.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className={H2}>How it stays free</h2>
          <p>
            It runs on low-cost hosting and voluntary donations. There are no ads, and your data isn&apos;t sold.
            The <Link href="/privacy/" className={A}>privacy page</Link> explains how your data is handled.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className={H2}>Where the jobs come from</h2>
          <p>
            The <Link href="/jobs/" className={A}>fresher jobs</Link> are collected from company career pages and job boards.
            Each one links to where we found it and names that source. We leave out pay that looks wrong, but we don&apos;t
            verify employers, so check every detail and never pay to apply.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className={H2}>Write to us</h2>
          <p>
            Found a wrong job listing, a bug or something missing? <a href="https://github.com/SevaVerse/creative.resumes/issues" target="_blank" rel="noopener noreferrer" className={A}>Open an issue on GitHub</a>,
            or use the email address in the <Link href="/privacy/#contact" className={A}>contact section</Link> of the privacy page.
          </p>
        </section>
        <Link href={BUILDER_HREF} className="self-start px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold">Make my resume</Link>
      </main>
    </div>
  );
}
