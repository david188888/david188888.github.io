"use client";

import { useEffect, useState } from "react";
import type { PostHeading } from "@/lib/content/posts";

interface InsightTocProps {
  headings: readonly PostHeading[];
  label: string;
}

/** Distance below the sticky reading masthead at which a heading counts as reached. */
const ACTIVE_OFFSET = 180;

/**
 * Article table of contents. Wide screens show it as a sticky column left of
 * the prose; narrow screens get the same list as a collapsible block above the
 * body. Both share one active state, driven by which `section-N` heading was
 * passed most recently while scrolling.
 */
export function InsightToc({ headings, label }: InsightTocProps) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const targets = headings
      .map(({ id }) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (targets.length === 0) return;

    let frame = 0;
    function update() {
      frame = 0;
      let current = targets[0].id;
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= ACTIVE_OFFSET) current = target.id;
        else break;
      }
      setActiveId(current);
    }
    function schedule() {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  const list = (
    <ol className="insight-toc-list">
      {headings.map((heading, index) => {
        const active = heading.id === activeId;
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              data-active={active ? "true" : undefined}
              aria-current={active ? "location" : undefined}
            >
              <span className="insight-toc-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{heading.text}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <nav className="insight-toc" aria-label={label}>
        <div className="insight-toc-sticky">
          <p className="insight-toc-label">{label}</p>
          {list}
        </div>
      </nav>
      <details className="insight-toc-compact">
        <summary>
          {label}
          <span className="insight-toc-count">{headings.length}</span>
        </summary>
        {list}
      </details>
    </>
  );
}
