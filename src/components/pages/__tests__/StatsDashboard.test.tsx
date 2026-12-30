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
import { formatDuration } from "@/components/analytics/report-format";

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
    today: "2026-10-16",
    selectedDate: "2026-10-15",
    detailMode: "combined",
    history: {
      status: "success",
      data: {
        summary: { views: 25, users: 4, sessions: 6, engagementSeconds: 300, averageSessionSeconds: 123 },
        previousSummary: { views: 20, users: 2, sessions: 5, engagementSeconds: 110, averageSessionSeconds: 64 },
        trend: [
          { date: "2026-10-15", views: 25, users: 4, sessions: 6, engagementSeconds: 300, averageSessionSeconds: 123 },
        ],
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
        totalRows: 1,
        entries: [
          {
            country: "China",
            region: "Guangdong",
            city: "Shenzhen",
            source: "github.com / referral",
            engagementSeconds: 133.9,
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
  it.each([
    [null, "—", "—"],
    [0, "0秒", "0s"],
    [0.04, "<1秒", "<1s"],
    [59.8, "1分", "1m"],
    [3661, "1小时1分1秒", "1h 1m 1s"],
  ] as const)("formats %s seconds with meaningful precision in both languages", (seconds, zh, en) => {
    expect(formatDuration(seconds, "zh")).toBe(zh);
    expect(formatDuration(seconds, "en")).toBe(en);
  });

  it("offers the whole calendar month in a jump menu and retains a single full-period option", () => {
    stub.state.days = "month";
    const html = renderToStaticMarkup(<StatsDashboard locale="zh" />);
    expect(html).toContain("跳转日期");
    expect(html).toContain('value="2026-10-01"');
    expect(html).toContain('value="2026-10-16"');
    expect(html).not.toContain('value="2026-10-17"');
    expect(html).toContain("上月同期");
  });

  it("keeps full-period details reachable without a time zone and only one reported date", () => {
    stub.state.today = null;
    stub.state.history.data!.timeZone = null;
    const html = renderToStaticMarkup(<StatsDashboard locale="en" />);
    expect(html).toContain("Full period");
    expect(html).toContain("Waiting for the GA4 reporting time zone");
    expect(html).not.toContain("Yesterday");
  });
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
      expect(html).toContain("Shenzhen");
      expect(html).toContain("Guangdong");
      expect(html).toContain("github.com / referral");
      expect(html).toContain(locale === "en" ? "This month" : "本月");
      expect(html).toContain(locale === "en" ? "Yesterday" : "昨天");
      expect(html).toContain(locale === "en" ? "2m 3s" : "2分3秒");
      expect(html).toContain(locale === "en" ? "1m 15s" : "1分15秒");
      expect(html).toContain(locale === "en" ? "45s" : "45秒");
      expect(html).toContain('dateTime="2026-10-16"');
      expect(html).toContain("analysis-template-gallery");
      expect(html).toContain("User explorer");
      expect(html).not.toContain("dateHour");
    },
  );

  it("shows omitted days as unavailable, including days on both sides of a real row", () => {
    const html = renderToStaticMarkup(<StatsDashboard locale="zh" />);
    expect(html.match(/aria-controls="traffic-detail"/g)).toHaveLength(7);
    expect(html).toContain('dateTime="2026-10-10"');
    expect(html).toMatch(/2026-10-16[^]*?<td>—<\/td><td>—<\/td>/);
    expect(html.match(/data-selected="true"/g)).toHaveLength(1);
  });

  it("does not label an unknown page as the homepage or invent city data", () => {
    const entry = stub.state.locationPages.data!.entries[0];
    Object.assign(entry, { city: "(not set)", pagePath: "(not set)", users: 0 });
    const html = renderToStaticMarkup(<StatsDashboard locale="zh" pageTitles={pageTitles} />);
    const detail = html.split('id="traffic-detail"')[1].split("</section>")[0];
    expect(detail).toContain("Guangdong");
    expect(detail).toContain("未知");
    expect(detail).not.toContain("个人主页");
    expect(detail).not.toContain("(not set)");
    expect(detail).not.toContain("Infinity");
  });

  it("keeps the selected date and durations visible on detail failure", () => {
    stub.state.locationPages = {
      status: "error", error: { code: "quota", name: "AnalyticsError", message: "quota" },
    };
    const html = renderToStaticMarkup(<StatsDashboard locale="zh" />);
    expect(html).toContain("重试");
    expect(html).toContain("昨天");
    expect(html).toContain("2分3秒");
    expect(html).not.toContain("Shenzhen");
  });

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
