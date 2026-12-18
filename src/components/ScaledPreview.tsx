"use client";
import React, { useEffect, useRef, useState } from "react";

/**
 * Renders children at a fixed "paper" width and scales them down to fit the container.
 * Used for live editor preview and template gallery thumbnails.
 * With `lazy`, children mount only once the preview nears the viewport, so a gallery of
 * full resume templates doesn't lay out every page at once on phones. `lazy` needs `maxHeight`,
 * which sizes the placeholder and avoids layout shift.
 */
export default function ScaledPreview({
  children,
  paperWidth = 860,
  maxHeight,
  className = "",
  lazy = false,
}: {
  children: React.ReactNode;
  paperWidth?: number;
  maxHeight?: number;
  className?: string;
  lazy?: boolean;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [height, setHeight] = useState(0);
  const [mounted, setMounted] = useState(!lazy);

  useEffect(() => {
    if (mounted) return;
    const outer = outerRef.current;
    if (!outer || typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(outer);
    return () => io.disconnect();
  }, [mounted]);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!mounted || !outer || !inner) return;
    const update = () => {
      const s = Math.min(1, outer.clientWidth / paperWidth);
      setScale(s);
      setHeight(inner.scrollHeight * s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [paperWidth, mounted]);

  if (!mounted) {
    return (
      <div
        ref={outerRef}
        aria-hidden="true"
        className={`relative w-full overflow-hidden bg-white dark:bg-neutral-900 ${className}`}
        style={{ height: maxHeight ?? 320 }}
      />
    );
  }

  return (
    <div
      ref={outerRef}
      className={`relative w-full overflow-hidden ${className}`}
      style={{ height: maxHeight ? Math.min(height, maxHeight) : height }}
    >
      <div
        ref={innerRef}
        className="absolute left-0 top-0 origin-top-left bg-white text-left"
        style={{ width: paperWidth, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
