"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { Locale } from "@/i18n/locales";
import { switchLocalePathname } from "@/i18n/routing";

// Only the next language navigation should restore the reader's place.
// No article text or reading history is persisted.
let pending: { path: string; index: number; fraction: number } | undefined;
// A local note is specific to one language and cannot anchor a translation.
const blocks = () => Array.from(document.querySelectorAll<HTMLElement>(".insight-body > :not(.side-note--local)"));
const offset = 80;

export function EditorialLocaleLink({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const pathname = usePathname() ?? "/";
  const next = locale === "zh" ? "en" : "zh";
  const href = switchLocalePathname(pathname, next);

  useEffect(() => {
    if (compact) return;
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    const position = pending;
    if (!position || position.path !== pathname) return;
    const frame = requestAnimationFrame(() => {
      pending = undefined;
      const target = blocks()[position.index];
      if (!target) return;
      const rect = target.getBoundingClientRect();
      window.scrollBy({ top: rect.top + position.fraction * rect.height - offset, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [compact, locale, pathname]);

  function remember() {
    try { localStorage.setItem("preferredLocale", next); } catch { /* Optional preference. */ }
    pending = undefined;
    if (window.scrollY < 80) return;
    const content = blocks();
    const index = content.findIndex((el) => el.getBoundingClientRect().bottom > offset);
    if (index < 0) return;
    const rect = content[index].getBoundingClientRect();
    pending = { path: href, index, fraction: Math.max(0, (offset - rect.top) / Math.max(1, rect.height)) };
  }

  return (
    <Link className="masthead-lang" href={href} hrefLang={next === "zh" ? "zh-CN" : "en"}
      onNavigate={remember} lang={next === "zh" ? "zh-CN" : "en"}>
      {next === "zh" ? "中文" : compact ? "EN" : "English"}
    </Link>
  );
}
