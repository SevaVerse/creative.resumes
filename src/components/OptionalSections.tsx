"use client";
import { DECLARATION_TEXT } from "@/data/editableSamples";
import Field from "@/components/Field";
import type { Declaration, PersonalDetail } from "@/types/resume";

const SUGGESTED = ["Languages known", "Date of birth", "Father's or mother's name", "Nationality", "Address"];

const INPUT = "w-full bg-white/50 dark:bg-black/20 border border-gray-300/50 dark:border-neutral-700/50 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none";
const ADD = "shrink-0 text-sm px-3 py-1.5 rounded-md bg-blue-100/80 text-blue-700 hover:bg-blue-200/80 border border-blue-200/80 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/80 dark:border-blue-800/80";
const REMOVE = "text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-500 font-medium";

/** Personal details and a declaration: off until added, because most private employers don't need them. */
export default function OptionalSections({ details, declaration, onDetails, onDeclaration }: {
  details: PersonalDetail[];
  declaration: Declaration | null;
  onDetails: (next: PersonalDetail[]) => void;
  onDeclaration: (next: Declaration | null) => void;
}) {
  const used = new Set(details.map((d) => d.label));
  const update = (index: number, change: Partial<PersonalDetail>) =>
    onDetails(details.map((d, i) => (i === index ? { ...d, ...change } : d)));

  return (
    <div className="mt-4 flex flex-col gap-4" data-optional-sections>
      <div>
        <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">Personal details (optional)</h3>
        <p className="mb-2 text-xs text-gray-600 dark:text-gray-400">
          Most private employers don&apos;t need these. Add only what the job notice asks for.
        </p>
        {details.length > 0 && (
          <ul className="mb-3 flex flex-col gap-3">
            {details.map((d, i) => (
              <li key={i} className="grid grid-cols-1 sm:grid-cols-[2fr_3fr_auto] gap-2 items-center">
                <input type="text" aria-label="Detail name" placeholder="Detail (e.g., Languages known)" maxLength={60} className={INPUT} value={d.label} onChange={(e) => update(i, { label: e.target.value })} />
                <input type="text" aria-label={d.label || "Detail"} placeholder={d.label || "Your answer"} maxLength={300} className={INPUT} value={d.value} onChange={(e) => update(i, { value: e.target.value })} />
                <button type="button" onClick={() => onDetails(details.filter((_, n) => n !== i))} className={`${REMOVE} justify-self-end`} aria-label={`Remove ${d.label || "detail"}`}>Remove</button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {SUGGESTED.filter((label) => !used.has(label)).map((label) => (
            <button key={label} type="button" onClick={() => onDetails([...details, { label, value: "" }])} className={ADD}>+ {label}</button>
          ))}
          <button type="button" onClick={() => onDetails([...details, { label: "", value: "" }])} className={ADD}>+ Other</button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">Declaration (optional)</h3>
          {declaration ? (
            <button type="button" onClick={() => onDeclaration(null)} className={REMOVE} aria-label="Remove declaration">Remove</button>
          ) : (
            <button type="button" onClick={() => onDeclaration({ text: DECLARATION_TEXT, place: "", date: "" })} className={ADD}>Add declaration</button>
          )}
        </div>
        <p className="mb-2 text-xs text-gray-600 dark:text-gray-400">
          Some banks, colleges and government offices ask for one. Your name goes under it, with space to sign.
        </p>
        {declaration && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <textarea aria-label="Declaration" maxLength={1000} className={`${INPUT} sm:col-span-2 min-h-[92px]`} value={declaration.text} onChange={(e) => onDeclaration({ ...declaration, text: e.target.value })} />
            <Field label="Place">
              <input type="text" placeholder="e.g. Pune" maxLength={100} className={INPUT} value={declaration.place} onChange={(e) => onDeclaration({ ...declaration, place: e.target.value })} />
            </Field>
            <Field label="Date">
              <input type="text" placeholder="Leave blank to write it by hand" maxLength={40} className={INPUT} value={declaration.date} onChange={(e) => onDeclaration({ ...declaration, date: e.target.value })} />
            </Field>
          </div>
        )}
      </div>
    </div>
  );
}
