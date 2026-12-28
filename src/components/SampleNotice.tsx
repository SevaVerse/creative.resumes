import { sampleLeftovers } from "@/lib/sampleDraft";
import type { ResumeData, SampleId } from "@/types/resume";

/** Reminds the visitor which parts are still the sample's made-up ones. Shows nothing once they are replaced. */
export default function SampleNotice({ data, sampleId }: { data: ResumeData; sampleId: SampleId | null }) {
  const left = sampleId ? sampleLeftovers(data, sampleId) : [];
  if (left.length === 0) return null;
  return (
    <p
      data-sample-notice
      className="mb-4 rounded-lg border border-teal-300/80 bg-teal-50/80 px-4 py-3 text-sm text-teal-900 dark:border-teal-800 dark:bg-teal-900/30 dark:text-teal-100"
    >
      <strong>This is a sample, and everyone in it is made up.</strong> Replace what isn&apos;t yours before you send it. Still from the sample: {left.join(", ")}.
    </p>
  );
}
