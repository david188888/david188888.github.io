"use client";

import { useEffect, useRef, useState } from "react";
import { EditorialLocaleLink } from "@/components/home/EditorialLocaleLink";
import type { Locale } from "@/i18n/locales";
import type { PostHeading } from "@/lib/content/posts";

interface InsightTocProps {
  headings: readonly PostHeading[];
  locale: Locale;
}

export function InsightToc({ headings, locale }: InsightTocProps) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");
  const [scrolled, setScrolled] = useState(false);
  const [returning, setReturning] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const compact = useRef<HTMLDetailsElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const label = locale === "zh" ? "目录" : "Contents";

  useEffect(() => {
    const targets = headings.map(({ id }) => document.getElementById(id)).filter((node) => node !== null);
    if (targets.length < 2) return;

    let frame = 0;
    let last = window.scrollY;
    const wide = window.matchMedia("(min-width: 1120px)");
    function update() {
      frame = 0;
      const y = window.scrollY;
      let current = targets[0].id;
      for (const target of targets) {
        if (target.getBoundingClientRect().top > 120) break;
        current = target.id;
      }
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = targets[targets.length - 1].id;
      }
      setActiveId(current);
      setScrolled(y > 180);
      if (wide.matches) modal.current?.close();
      if (y < window.innerHeight * .85 || wide.matches) setReturning(false);
      else if (Math.abs(y - last) > 3) setReturning(y < last);
      last = y;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [headings]);

  useEffect(() => {
    const container = rail.current?.querySelector("ol");
    const active = container?.querySelector<HTMLElement>("a[aria-current]");
    if (!container || !active) return;
    if (active.offsetTop < container.scrollTop + 8) container.scrollTop = active.offsetTop - 22;
    const end = active.offsetTop + active.offsetHeight;
    if (end > container.scrollTop + container.clientHeight) container.scrollTop = end - container.clientHeight + 24;
  }, [activeId]);

  if (headings.length < 2) return null;
  const list = (
    <ol className="insight-toc-list">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            aria-current={heading.id === activeId ? "location" : undefined}
            onClick={() => {
              if (compact.current) compact.current.open = false;
              modal.current?.close();
            }}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav className="insight-toc" aria-label={label}>
        <div className="insight-toc-sticky" ref={rail}>
          <div className="toc-heading">{label}{scrolled && <EditorialLocaleLink locale={locale} compact />}</div>
          {list}
        </div>
      </nav>
      <details className="insight-toc-compact" ref={compact}>
        <summary>{label}<span>{headings.length}</span></summary>
        {list}
      </details>
      <button
        type="button" className="toc-return" hidden={!returning} aria-haspopup="dialog"
        onClick={() => {
          modal.current?.showModal();
          modal.current?.querySelector<HTMLElement>("a[aria-current]")?.focus();
        }}
      >
        {label}
      </button>
      <dialog className="toc-modal" ref={modal} aria-label={label}
        onClick={(event) => { if (event.target === event.currentTarget) modal.current?.close(); }}>
        <div className="toc-heading">
          <span>{label}</span>
          <EditorialLocaleLink locale={locale} compact />
          <button type="button" aria-label={locale === "zh" ? "关闭目录" : "Close contents"}
            onClick={() => modal.current?.close()}>×</button>
        </div>
        {list}
      </dialog>
    </>
  );
}
