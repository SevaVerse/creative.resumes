import type { JobSector } from "@/types/database";
import type { Pay } from "./pay";

/** A job as returned by a source adapter, before classification and storage. */
export type RawJob = {
  source: string;
  title: string;
  organization: string;
  url: string;
  location?: string | null;
  /** Street address and PIN code of the office, only when the board's API gives them (see address.ts). */
  streetAddress?: string | null;
  postalCode?: string | null;
  /** Opening of the description. Short on purpose: broad fresher signals are only trusted this early. */
  summary?: string | null;
  /** Fuller plain-text description, used to classify the job; its opening is stored as the listing's text. */
  details?: string | null;
  employmentType?: string | null;
  postedAt?: string | null;
  lastDate?: string | null;
  /** Pay range from the source's structured fields (never a predicted or estimated figure). */
  pay?: Pay | null;
  /** Set when the source itself is known to be government/private. */
  sector?: JobSector;
  /** Skip the entry-level keyword check (e.g. a feed that is already fresher-only). */
  trustedEntryLevel?: boolean;
};

export type SourceResult = { source: string; jobs: RawJob[]; error?: string };

/** Stored rows a source is responsible for: all rows with `source`, or only those for one `organization`. */
export type SourceScope = { source: string; organization?: string };

export type JobSource = { name: string; fetch: () => Promise<RawJob[]>; scope: SourceScope };
