import type { ReactNode } from "react";

/** A form control with its name above it, so the name is still there once something is typed. */
export default function Field({ label, optional = false, className = "", children }: { label: string; optional?: boolean; className?: string; children: ReactNode }) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {optional && <span className="font-normal text-gray-600 dark:text-gray-400"> (optional)</span>}
      </span>
      {children}
    </label>
  );
}
