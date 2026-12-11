import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DashboardState } from "@/lib/analytics/dashboard-session";

const stub = vi.hoisted(() => ({ state: {} as DashboardState }));

vi.mock("@/lib/analytics/dashboard-session", () => ({
  DashboardSession: class {
    subscribe = () => () => {};
    getSnapshot = () => stub.state;
    getServerSnapshot = () => stub.state;
  },
}));

import { StatsDashboard } from "@/components/analytics/StatsDashboard";

const pageTitles = {
  "/insights/example/": {
    title: "示例产业观察文章",
    locale: "zh" as const,
    canonicalPath: "/insights/example/",
  },
};

beforeEach(() => {
  stub.state = {
    connection: "connected",
    days: 7,
    history: {
      status: "success",
      data: {
        summary: { views: 25, users: 4, sessions: 6 },
        previousSummary: { views: 20, users: 2, sessions: 5 },
        trend: [
          { date: "2026-10-15", label: "2026-10-15", views: 25, users: 4 },
        ],
        isHourly: false,
        pages: [{ label: "/insights/example/", value: 25, secondaryValue: 4 }],
        sources: [{ label: "Direct", value: 6, secondaryValue: 4 }],
        timeZone: "Asia/Shanghai",
        limited: true,
      },
      fetchedAt: 1000,
    },
    realtime: { status: "success", data: 0, fetchedAt: 1000 },
    audience: {
      status: "success",
      data: {
        countries: [{ label: "China", value: 4 }],
        cities: [{ label: "China · Shanghai · (not set)", value: 3 }],
        devices: [{ label: "mobile", value: 3 }],
        browsers: [{ label: "Safari", value: 3 }],
        referrals: [{ label: "github.com / referral", value: 6 }],
        limited: false,
      },
      fetchedAt: 1000,
    },
    locationPages: {
      status: "success",
      data: {
        entries: [
          {
            country: "China",
            city: "Shanghai",
            device: "mobile",
            pagePath: "/insights/example/",
            views: 15,
            users: 3,
          },
        ],
        limited: false,
      },
      fetchedAt: 1000,
    },
  };
});

describe("inline statistics display", () => {
  it.each(["zh", "en"] as const)(
    "renders readable real-data values, resolved titles, geo breakdown and accessible trends in %s",
    (locale) => {
      const html = renderToStaticMarkup(
        <StatsDashboard locale={locale} pageTitles={pageTitles} />,
      );
      expect(html).toContain("/insights/example/");
      expect(html).toContain("示例产业观察文章");
      expect(html).toContain("Asia/Shanghai");
      expect(html).toContain("2026-10-15");
      expect(html).toContain("<table");
      expect(html).toContain("<svg");
      expect(html).toContain(">25<");
      expect(html).toContain(">4<");
      expect(html).toContain(">0<");
      // Period-over-period delta for users (4 vs 2 -> +100%)
      expect(html).toContain("↑ 100%");
      expect(html).toContain(locale === "en" ? "Results may be incomplete" : "结果可能不完整");
      // Countries render both on the world map and in the visible ranking list.
      expect(html).toContain(locale === "en" ? "China: 4 visitors" : "China: 4 访客");
      expect(html).toContain(locale === "en" ? "China" : "中国大陆");
      expect(html).toContain(locale === "en" ? "mobile" : "手机");
      expect(html).toContain(locale === "en" ? "4 visitors" : "4 访客");
      // Location x Page matrix renders Shanghai entry
      expect(html).toContain("Shanghai");
    },
  );

  it("does not turn missing or loading counts into zero", () => {
    stub.state.history = { status: "loading" };
    stub.state.realtime = { status: "loading" };
    const html = renderToStaticMarkup(<StatsDashboard locale="zh" pageTitles={pageTitles} />);
    expect(html).not.toContain(">0<");
    expect(html).toContain("加载中");
    expect(html).toContain("—");
  });

  it("keeps successful overview visible when audience details are unavailable", () => {
    stub.state.audience = {
      status: "error",
      error: { code: "quota", name: "AnalyticsError", message: "quota" },
    };
    const html = renderToStaticMarkup(<StatsDashboard locale="zh" pageTitles={pageTitles} />);
    expect(html).toContain(">25<");
    expect(html).toContain("请求额度暂时受限");
    expect(html).not.toContain("China: 4 访客");
  });
});
