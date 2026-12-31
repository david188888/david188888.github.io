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
  const [open, setOpen] = useState<"nav" | "language" | null>(null);
  const navOpen = open === "nav";
  const languageOpen = open === "language";
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const languageToggle = useRef<HTMLButtonElement>(null);
  const languages = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = open === "nav" ? toggle.current : languageToggle.current;
    const panel = open === "nav" ? nav.current : languages.current;
    const close = () => setOpen(null);
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!trigger?.contains(target) && !panel?.contains(target)) close();
    };
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        trigger?.focus();
      }
    }
    const wide = window.matchMedia("(min-width: 851px)");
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
    <header className="masthead" id="top">
      <Link className="wordmark" href={localizedHref("/", locale)} aria-label={zh ? "返回首页" : "Home"}>
        <span className="monogram" lang="en">DL<span>.</span></span>
        {variant !== "home" && <span>{authorConfig.nameLocalized[locale]}</span>}
      </Link>
      <button
        type="button" ref={toggle} className="menu-toggle"
        aria-label={zh ? "菜单" : "Menu"} aria-controls="main-navigation"
        aria-expanded={navOpen} onClick={() => setOpen(navOpen ? null : "nav")}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={navOpen ? "M4 4l12 12M16 4 4 16" : "M2 7h16M2 13h16"} /></svg>
      </button>
      <nav className="masthead-nav" aria-label={zh ? "页面导航" : "Page navigation"}
        ref={nav} id="main-navigation" data-open={navOpen || undefined} onClick={() => setOpen(null)}>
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
        <div className="language-picker">
          <button
            type="button" ref={languageToggle} className="language-toggle"
            aria-label={zh ? "切换语言，当前为中文" : "Change language, currently English"}
            aria-controls="language-options" aria-expanded={languageOpen}
            onClick={() => setOpen(languageOpen ? null : "language")}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 5h13M8.5 2v3M12 5c-1 5-4.5 9-9 12M5 9c1 2.5 3.3 5 6 6.5M12 21l5-12 5 12m-8-4h6" />
            </svg>
            {zh ? "中文" : "English"}
            <svg className="language-chevron" viewBox="0 0 12 12" aria-hidden="true">
              <path d="m2 4 4 4 4-4" />
            </svg>
          </button>
          <div ref={languages} id="language-options" className="language-options" hidden={!languageOpen}
            onClick={() => setOpen(null)}>
            {(["zh", "en"] as const).map((option) => option === locale ? (
              <button key={option} type="button" aria-pressed="true" onClick={() => languageToggle.current?.focus()}>
                {zh ? "中文" : "English"}
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>
              </button>
            ) : (
              <EditorialLocaleLink key={option} locale={locale} />
            ))}
          </div>
        </div>
        <EditorialThemeToggle locale={locale} />
      </div>
    </header>
  );
}
