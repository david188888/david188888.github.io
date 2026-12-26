"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authorConfig } from "@/config/author";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { EditorialLocaleLink } from "./EditorialLocaleLink";
import { EditorialThemeToggle } from "./EditorialThemeToggle";

const sectionLinks = [
  { id: "insights", href: "/insights/", label: { en: "Writing", zh: "观察和思考" } },
  { id: "experience", href: "#experience", label: { en: "Experience", zh: "实习" } },
  { id: "research", href: "#research", label: { en: "Papers", zh: "论文" } },
  { id: "projects", href: "#projects", label: { en: "Projects", zh: "开源" } },
  { id: "education", href: "#education", label: { en: "Education", zh: "教育" } },
] as const;

export type EditorialMastheadVariant = "home" | "page" | "project";

interface EditorialMastheadProps {
  locale?: Locale;
  variant?: EditorialMastheadVariant;
  current?: "insights" | "experience" | "projects";
}

export function EditorialMasthead({
  locale = defaultLocale,
  variant = "home",
  current = variant === "project" ? "projects" : undefined,
}: EditorialMastheadProps) {
  const zh = locale === "zh";
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    const wide = window.matchMedia("(min-width: 851px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="masthead" ref={header} id="top">
      <Link className="wordmark" href={localizedHref("/", locale)} aria-label={zh ? "返回首页" : "Home"}>
        <span className="monogram" lang="en">DL<span>.</span></span>
        {variant !== "home" && <span>{authorConfig.nameLocalized[locale]}</span>}
      </Link>
      <button
        type="button" ref={toggle} className="menu-toggle"
        aria-label={zh ? "菜单" : "Menu"} aria-controls="main-navigation"
        aria-expanded={open} onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={open ? "M4 4l12 12M16 4 4 16" : "M2 7h16M2 13h16"} /></svg>
      </button>
      <nav className="masthead-nav" aria-label={zh ? "页面导航" : "Page navigation"}
        id="main-navigation" data-open={open || undefined} onClick={() => setOpen(false)}>
        {sectionLinks.map(({ id, href, label }) => (
          <Link
            key={id}
            href={localizedHref(variant !== "home" && href.startsWith("#") ? "/" + href : href, locale)}
            aria-current={id === current ? (id === "insights" ? "page" : "location") : undefined}
          >
            {label[locale]}
          </Link>
        ))}
      </nav>
      <div className="masthead-tools">
        <EditorialLocaleLink locale={locale} />
        <EditorialThemeToggle locale={locale} />
      </div>
    </header>
  );
}
