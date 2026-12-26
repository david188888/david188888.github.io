"use client";

import type { Locale } from "@/i18n/locales";
import { EDITORIAL_THEME_KEY } from "./editorialTheme";

export function EditorialThemeToggle({ locale }: { locale: Locale }) {
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.edTheme === "dark" ? "light" : "dark";
    root.dataset.edTheme = theme;
    try {
      localStorage.setItem(EDITORIAL_THEME_KEY, theme);
    } catch {
      // The selected theme still works when the browser blocks storage.
    }
  }

  return (
    <button type="button" className="ed-theme-switch" onClick={toggle}>
      <span className="to-dark">
        <span className="sr-only">{locale === "zh" ? "切换至深色" : "Switch to dark mode"}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 14.1A9 9 0 0 1 9.9 3.5a8.5 8.5 0 1 0 10.6 10.6Z" />
        </svg>
      </span>
      <span className="to-light">
        <span className="sr-only">{locale === "zh" ? "切换至浅色" : "Switch to light mode"}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
        </svg>
      </span>
    </button>
  );
}
