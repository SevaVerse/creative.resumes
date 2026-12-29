"use client";
import type { MouseEvent } from "react";
import Link from "next/link";
import ScaledPreview from "@/components/ScaledPreview";
import { TEMPLATES } from "@/components/templates/registry";
import { EDITABLE_SAMPLES, samplesForFormat } from "@/data/editableSamples";
import type { SampleId } from "@/types/resume";

// The homepage lists only fields that have samples in src/data/editableSamples.ts, so every row opens one.
const GROUPS: { format: string; title: string; guide: string; note?: string }[] = [
  { format: "bcom-fresher", title: "B.Com freshers", guide: "B.Com guide" },
  {
    format: "government-job",
    title: "Government contract posts",
    guide: "Government guide",
    note: "Our own samples, not official formats. If the notice gives a form, use that.",
  },
];

const SHOWN: SampleId = "bcom-accounts";

const sampleHref = (id: SampleId) => `/?sample=${id}`;

type Props = {
  /** Opens a sample without reloading. Return false to let the link load the page instead. */
  onPick: (id: SampleId) => boolean;
};

/** The samples a visitor can open, one tap each. The links also work before the page's script has loaded. */
export function SamplePicker({ onPick }: Props) {
  const pick = (id: SampleId) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (onPick(id)) e.preventDefault();
  };
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left" data-home-samples>
      {GROUPS.map((g) => (
        <section key={g.format} aria-labelledby={`samples-${g.format}`} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={`samples-${g.format}`} className="font-bold text-gray-900 dark:text-white">{g.title}</h2>
            <Link href={`/resume-format/${g.format}/`} className="shrink-0 text-sm text-blue-700 dark:text-blue-300 hover:underline">{g.guide}</Link>
          </div>
          <ul className="flex flex-col gap-2">
            {samplesForFormat(g.format).map((s) => (
              <li key={s.id}>
                <a
                  href={sampleHref(s.id)}
                  onClick={pick(s.id)}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 font-medium text-gray-900 dark:text-white hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                >
                  <span>{s.label}</span>
                  <span className="shrink-0 text-sm font-semibold text-blue-700 dark:text-blue-300">Edit <span aria-hidden="true">→</span></span>
                </a>
              </li>
            ))}
          </ul>
          {g.note && <p className="text-xs text-gray-600 dark:text-gray-400">{g.note}</p>}
        </section>
      ))}
    </div>
  );
}

/** A look at one sample. Drawn only in the browser, so its made-up person isn't part of the page's own text. */
export function SamplePeek() {
  const sample = EDITABLE_SAMPLES[SHOWN];
  const Sample = TEMPLATES[sample.template].Component;
  return (
    <figure className="w-full rounded-xl border border-gray-200 dark:border-neutral-800 bg-white shadow-lg overflow-hidden">
      <div aria-hidden="true">
        <ScaledPreview lazy maxHeight={520}>
          <Sample {...sample.data} />
        </ScaledPreview>
      </div>
      <figcaption className="border-t border-gray-200 bg-white px-4 py-2 text-xs text-gray-600">
        The “{sample.label}” sample. Every person, college and employer in the samples is made up.
      </figcaption>
    </figure>
  );
}
