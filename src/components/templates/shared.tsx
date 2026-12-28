import React from "react";
import type { Declaration, ExperienceItem, PersonalDetail } from "@/types/resume";

/** Splits free text into trimmed, non-empty lines; strips leading bullet glyphs. */
export function toLines(text?: string): string[] {
  return (text || "")
    .split("\n")
    .map((l) => l.replace(/^\s*[•\-*–]\s*/, "").trim())
    .filter(Boolean);
}

export function dateRange(exp: ExperienceItem): string {
  const end = exp.current ? "Present" : exp.endDate || "";
  return [exp.startDate, end].filter(Boolean).join(" – ");
}

export function hasExperience(experiences?: ExperienceItem[]): boolean {
  return !!experiences?.some((e) => e.title || e.company || e.details);
}

export function Bullets({ text, className = "" }: { text?: string; className?: string }) {
  const lines = toLines(text);
  if (lines.length === 0) return null;
  if (lines.length === 1) return <p className={className}>{lines[0]}</p>;
  return (
    <ul className={`list-disc pl-5 ${className}`}>
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

/**
 * Profile photo as a plain <img>. Templates are also rendered to static HTML on the server for PDF
 * export, where next/image (a client component) cannot run; images are unoptimized anyway (next.config),
 * and eager loading keeps the photo from being missing in the printed page.
 */
export function ProfilePhoto({ src, alt = "Profile picture", size, className }: { src: string; alt?: string; size: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={size} height={size} className={className} />;
}

/** Personal details that have something to print. */
export function filledDetails(details?: PersonalDetail[]): PersonalDetail[] {
  return details?.filter((d) => d.value.trim()) ?? [];
}

/**
 * The optional personal details and declaration, last on every template. Prints nothing until the
 * visitor adds them. `section` wraps each one in the template's own heading style.
 */
export function ExtraSections({ name, personalDetails, declaration, textClass, section }: {
  name: string;
  personalDetails?: PersonalDetail[];
  declaration?: Declaration | null;
  textClass: string;
  section: (title: string, body: React.ReactNode) => React.ReactNode;
}) {
  const details = filledDetails(personalDetails);
  return (
    <>
      {details.length > 0 && section("Personal Details", (
        <ul className={`${textClass} leading-relaxed`}>
          {details.map((d, i) => (
            <li key={i}>
              {d.label.trim() && <span className="font-semibold">{d.label.trim()}: </span>}
              {d.value}
            </li>
          ))}
        </ul>
      ))}
      {declaration?.text.trim() && section("Declaration", (
        <div className={`${textClass} leading-relaxed`} style={{ breakInside: "avoid" }}>
          <p>{declaration.text}</p>
          <div className="mt-3 flex items-end justify-between gap-6">
            <div>
              <div>Place: {declaration.place}</div>
              <div>Date: {declaration.date}</div>
            </div>
            <div className="pt-6 text-right">({name})</div>
          </div>
        </div>
      ))}
    </>
  );
}
