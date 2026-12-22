"use client";

import { ChevronDown } from "lucide-react";
import { useId, useRef, useState, useLayoutEffect } from "react";

export function ReviewReport({ text }: { text: string }) {
  const id = useId();
  const report = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [long, setLong] = useState(false);

  useLayoutEffect(() => {
    const element = report.current;
    if (!element) return;
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
      setLong(element.scrollHeight > 4 * lineHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text]);

  return (
    <>
      <p
        ref={report}
        id={id}
        className={long && !expanded ? "line-clamp-4" : undefined}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          className="mt-1 -mb-2 flex min-h-11 items-center gap-2 text-sm font-semibold text-teal-800"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => {
            if (
              expanded &&
              report.current &&
              report.current.getBoundingClientRect().top < 64
            ) {
              report.current.scrollIntoView({ block: "start" });
            }
            setExpanded(!expanded);
          }}
        >
          {expanded ? "Weniger anzeigen" : "Weiterlesen"}
          <ChevronDown
            aria-hidden
            size={16}
            className={expanded ? "rotate-180" : undefined}
          />
        </button>
      )}
    </>
  );
}
