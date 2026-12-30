import { describe, expect, it } from "vitest";
import {
  mergePagesByContent,
  normalizeAnalyticsPath,
  resolvePageInfo,
  type PageTitleDirectory,
} from "../page-titles";

const directory: PageTitleDirectory = {
  "/": { title: "个人主页", locale: "zh", canonicalPath: "/" },
  "/en/": { title: "Homepage", locale: "en", canonicalPath: "/" },
  "/insights/instinct-valuation/": {
    title: "Instinct 个人 Agent 估值分析",
    locale: "zh",
    canonicalPath: "/insights/instinct-valuation/",
  },
  "/en/insights/instinct-valuation/": {
    title: "Instinct Personal Agent Valuation",
    locale: "en",
    canonicalPath: "/insights/instinct-valuation/",
  },
};

describe("analytics page title resolution and bilingual merging", () => {
  it("normalizes query strings and trailing slashes consistently", () => {
    expect(normalizeAnalyticsPath("/")).toBe("/");
    expect(normalizeAnalyticsPath("/en")).toBe("/en/");
    expect(normalizeAnalyticsPath("/insights/instinct-valuation?utm_source=x")).toBe(
      "/insights/instinct-valuation/",
    );
    expect(normalizeAnalyticsPath("/files/cv.pdf")).toBe("/files/cv.pdf");
  });

  it("resolves known article titles and static fallback pages", () => {
    const zhPost = resolvePageInfo("/insights/instinct-valuation", directory, "zh");
    expect(zhPost.title).toBe("Instinct 个人 Agent 估值分析");
    expect(zhPost.localeBadge).toBe("ZH");

    const enPost = resolvePageInfo("/en/insights/instinct-valuation/", directory, "zh");
    expect(enPost.title).toBe("Instinct Personal Agent Valuation");
    expect(enPost.localeBadge).toBe("EN");

    const staticPage = resolvePageInfo("/cv/", directory, "zh");
    expect(staticPage.title).toBe("个人简历 (CV)");
  });

  it("merges bilingual views without double-counting visitors across paths", () => {
    const merged = mergePagesByContent(
      [
        { label: "/insights/instinct-valuation/", value: 20, secondaryValue: 5 },
        { label: "/en/insights/instinct-valuation/", value: 12, secondaryValue: 4 },
        { label: "/", value: 15, secondaryValue: 6 },
      ].map((r) => ({ label: r.label, value: r.value, users: r.secondaryValue })),
      directory,
      "zh",
    );

    expect(merged).toHaveLength(2);
    expect(merged[0]).toEqual({
      canonicalPath: "/insights/instinct-valuation/",
      primaryPath: "/insights/instinct-valuation/",
      title: "Instinct 个人 Agent 估值分析",
      views: 32,
      users: null,
      locales: ["ZH", "EN"],
    });
    expect(merged[1].users).toBe(6);
  });
});
