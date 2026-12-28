import { EDITABLE_SAMPLES } from "@/data/editableSamples";
import { toResumeData } from "@/lib/resumeData";
import type { ResumeData, SampleId } from "@/types/resume";

// Compares what is in the builder with the sample it started from.

const contentKey = (data: ResumeData) => JSON.stringify(toResumeData(data));

/** True while nothing in the sample has been changed. */
export function isUntouchedSample(data: ResumeData, id: SampleId): boolean {
  return contentKey(data) === contentKey(EDITABLE_SAMPLES[id].data);
}

/** Parts that still hold the made-up person's details, in the order the form shows them. */
export function sampleLeftovers(data: ResumeData, id: SampleId): string[] {
  const sample = EDITABLE_SAMPLES[id].data;
  const companies = new Set(sample.experiences.map((e) => e.company));
  return [
    data.name === sample.name && "name",
    data.email === sample.email && "email",
    data.phone === sample.phone && "phone",
    data.linkedin === sample.linkedin && "LinkedIn",
    data.experiences.some((e) => companies.has(e.company)) && "work experience",
    data.education === sample.education && "education",
  ].filter((part): part is string => Boolean(part));
}
