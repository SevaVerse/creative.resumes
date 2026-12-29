"use client";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Calls back when the query string changes: Back, Forward, or a link to another step. It is its own
 * component because useSearchParams needs a Suspense boundary, and the page around it must stay
 * server-rendered for search engines.
 */
export default function BuilderStepListener({ onChange }: { onChange: () => void }) {
  const params = useSearchParams();
  const latest = useRef(onChange);
  useEffect(() => { latest.current = onChange; });
  useEffect(() => { latest.current(); }, [params]);
  return null;
}
