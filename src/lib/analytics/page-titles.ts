import type { Locale } from "@/i18n/locales";

export interface PageTitleEntry {
  title: string;
  locale: Locale;
  canonicalPath: string;
}

export type PageTitleDirectory = Record<string, PageTitleEntry>;

export interface ResolvedPageInfo {
  rawPath: string;
  normalizedPath: string;
  canonicalPath: string;
  title: string;
  localeBadge: "ZH" | "EN";
  isKnownRoute: boolean;
}

export function normalizeAnalyticsPath(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/)[0]?.trim() || "/";
  if (withoutQuery === "/" || withoutQuery === "") return "/";
  const withLeading = withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
  if (withLeading === "/en") return "/en/";
  if (withLeading.endsWith("/")) return withLeading;
  // Preserve file extensions like .pdf
  if (/\.[a-z0-9]+$/i.test(withLeading)) return withLeading;
  return `${withLeading}/`;
}

export function getCanonicalPath(normalizedPath: string): { canonicalPath: string; locale: Locale } {
  if (normalizedPath === "/en/") {
    return { canonicalPath: "/", locale: "en" };
  }
  if (normalizedPath.startsWith("/en/")) {
    return { canonicalPath: normalizedPath.slice(3), locale: "en" };
  }
  return { canonicalPath: normalizedPath, locale: "zh" };
}

const staticFallbackTitles: Record<string, { zh: string; en: string }> = {
  "/": { zh: "个人主页", en: "Homepage" },
  "/insights/": { zh: "观察和思考 · 全部文章", en: "Blog" },
  "/projects/tradingagents/": { zh: "TradingAgents 项目", en: "TradingAgents Project" },
  "/cv/": { zh: "个人简历 (CV)", en: "Curriculum Vitae" },
  "/publications/": { zh: "学术论文", en: "Publications" },
  "/talks/": { zh: "演讲与报告", en: "Talks & Presentations" },
  "/teaching/": { zh: "教学经历", en: "Teaching" },
  "/posts/": { zh: "文章归档", en: "Posts Archive" },
  "/sitemap/": { zh: "站点地图", en: "Sitemap" },
  "/terms/": { zh: "条款与隐私", en: "Terms & Privacy" },
  "/stats/": { zh: "站点统计", en: "Site Statistics" },
};

function formatSlugFallback(canonicalPath: string): string {
  const trimmed = canonicalPath.replace(/^\/+|\/+$/g, "");
  if (!trimmed) return "/";
  const lastSegment = trimmed.split("/").pop() ?? trimmed;
  return lastSegment.replace(/[-_]+/g, " ");
}

export function resolvePageInfo(
  rawPath: string,
  directory: PageTitleDirectory = {},
  uiLocale: Locale = "zh",
): ResolvedPageInfo {
  const normalizedPath = normalizeAnalyticsPath(rawPath);
  const { canonicalPath, locale } = getCanonicalPath(normalizedPath);
  const direct = directory[normalizedPath];
  if (direct) {
    return {
      rawPath,
      normalizedPath,
      canonicalPath: direct.canonicalPath,
      title: direct.title,
      localeBadge: direct.locale === "en" ? "EN" : "ZH",
      isKnownRoute: true,
    };
  }

  const staticMatch = staticFallbackTitles[canonicalPath];
  if (staticMatch) {
    return {
      rawPath,
      normalizedPath,
      canonicalPath,
      title: staticMatch[uiLocale === "en" ? "en" : "zh"],
      localeBadge: locale === "en" ? "EN" : "ZH",
      isKnownRoute: true,
    };
  }

  return {
    rawPath,
    normalizedPath,
    canonicalPath,
    title: formatSlugFallback(canonicalPath),
    localeBadge: locale === "en" ? "EN" : "ZH",
    isKnownRoute: false,
  };
}

export interface PageMetricRow {
  label: string;
  value: number;
  users?: number;
  secondaryValue?: number;
}

export interface MergedPageRow {
  canonicalPath: string;
  primaryPath: string;
  title: string;
  views: number;
  users: number | null;
  locales: ("ZH" | "EN")[];
}

export function mergePagesByContent(
  rows: PageMetricRow[],
  directory: PageTitleDirectory = {},
  uiLocale: Locale = "zh",
): MergedPageRow[] {
  const grouped = new Map<string, MergedPageRow>();

  for (const row of rows) {
    const info = resolvePageInfo(row.label, directory, uiLocale);
    const existing = grouped.get(info.canonicalPath);
    const preferredLocaleBadge = uiLocale === "en" ? "EN" : "ZH";

    const rowUsers = row.users ?? row.secondaryValue ?? null;

    if (!existing) {
      grouped.set(info.canonicalPath, {
        canonicalPath: info.canonicalPath,
        primaryPath: info.normalizedPath,
        title: info.title,
        views: row.value,
        users: rowUsers,
        locales: [info.localeBadge],
      });
      continue;
    }

    existing.views += row.value;
    // One visitor may have viewed both paths. Only GA4 can deduplicate them.
    existing.users = null;
    if (!existing.locales.includes(info.localeBadge)) {
      existing.locales.push(info.localeBadge);
    }
    if (info.localeBadge === preferredLocaleBadge) {
      existing.title = info.title;
      existing.primaryPath = info.normalizedPath;
    }
  }

  return Array.from(grouped.values()).sort((a, b) => b.views - a.views);
}
