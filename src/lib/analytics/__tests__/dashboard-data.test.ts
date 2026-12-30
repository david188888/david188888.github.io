import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AnalyticsError,
  audienceRequest,
  engagementPerUser,
  sessionDuration,
  fetchAudienceAnalytics,
  fetchHistoricalAnalytics,
  fetchLocationPagesAnalytics,
  historicalRequest,
  locationPagesRequest,
  parseAudienceAnalytics,
  parseHistoricalAnalytics,
  parseLocationPagesAnalytics,
  parseRealtimeAnalytics,
} from "../dashboard-data";
import { reportPeriod } from "../report-dates";
import { ANALYTICS_READONLY_SCOPE, parseGoogleToken, requestGoogleToken } from "../google-auth";

function report(
  dimensions: string[],
  metrics: string[],
  rows: [string[], string[]][] = [],
  metadata = {},
) {
  return {
    dimensionHeaders: dimensions.map((name) => ({ name })),
    metricHeaders: metrics.map((name) => ({ name })),
    rows: rows.map(([dims, values]) => ({
      dimensionValues: dims.map((value) => ({ value })),
      metricValues: values.map((value) => ({ value })),
    })),
    metadata,
  };
}

const summaryMetrics = [
  "screenPageViews", "activeUsers", "sessions", "userEngagementDuration", "averageSessionDuration",
];
const fixture = () => ({
  reports: [
    report([], summaryMetrics, [[[], ["25", "4", "6", "121.6", "45.32"]]], {
      timeZone: "Asia/Shanghai",
    }),
    report(
      ["date"],
      summaryMetrics,
      [
        [["20261016"], ["15", "3", "4", "81.6", "38.000001"]],
        [["20261015"], ["10", "2", "2", "40", "70"]],
      ],
    ),
    report(
      ["pagePath"],
      ["screenPageViews", "activeUsers"],
      [
        [["/insights/post/"], ["20", "4"]],
        [["/"], ["5", "2"]],
      ],
    ),
    report(["sessionDefaultChannelGroup"], ["sessions", "activeUsers"], [[["Direct"], ["6", "4"]]]),
    report([], summaryMetrics, [[[], ["20", "2", "5", "30", "14"]]]),
  ],
});

const audienceFixture = () => ({
  reports: [
    report(["country"], ["activeUsers"], [[["China"], ["4"]]]),
    report(
      ["country", "region", "city"],
      ["activeUsers"],
      [
        [["China", "Shanghai", "Shanghai"], ["3"]],
        [["China", "", "(not set)"], ["1"]],
      ],
    ),
    report(["deviceCategory"], ["activeUsers"], [[["mobile"], ["3"]]]),
    report(["browser"], ["activeUsers"], [[["Safari"], ["3"]]]),
    report(["sessionSourceMedium"], ["sessions"], [[["github.com / referral"], ["6"]]]),
  ],
});

const locationPagesFixture = () =>
  report(
    ["country", "region", "city", "deviceCategory", "sessionSourceMedium", "pagePath"],
    ["screenPageViews", "activeUsers", "userEngagementDuration"],
    [[["China", "Guangdong", "Shenzhen", "mobile", "github.com / referral", "/insights/post/"], ["7", "2", "90.5"]]],
  );

afterEach(() => vi.unstubAllGlobals());

describe("GA4 dashboard reports", () => {
  it("requests inclusive multi-day totals with previous period comparison and daily durations", () => {
    for (const days of [7, 30, 90] as const) {
      const request = historicalRequest(reportPeriod(days));
      expect(request.requests).toHaveLength(5);
      expect(
        request.requests.slice(0, 4).every((r) => r.dateRanges[0].startDate === `${days - 1}daysAgo`),
      ).toBe(true);
      expect(request.requests[4].dateRanges[0]).toEqual({
        startDate: `${days * 2 - 1}daysAgo`,
        endDate: `${days}daysAgo`,
      });
      expect(request.requests[0]).not.toHaveProperty("dimensions");
      expect(request.requests[1].dimensions).toEqual([{ name: "date" }]);
      expect(JSON.stringify(request)).not.toContain("dimensionFilter");
      expect(request.requests[2].limit).toBe("20");
    }

    const todayRequest = historicalRequest(reportPeriod(0));
    expect(todayRequest.requests[1].dimensions).toEqual([{ name: "date" }]);
    expect(todayRequest.requests[1].metrics.map((m) => m.name)).toEqual(summaryMetrics);
    expect(todayRequest.requests[0].dateRanges[0]).toEqual({ startDate: "today", endDate: "today" });
    expect(todayRequest.requests[4].dateRanges[0]).toEqual({
      startDate: "yesterday",
      endDate: "yesterday",
    });
  });

  it("parses current and previous totals, sorts dates, and preserves page metrics", () => {
    const result = parseHistoricalAnalytics(fixture());
    expect(result.summary).toMatchObject({ views: 25, users: 4, sessions: 6 });
    expect(engagementPerUser(result.summary)).toBeCloseTo(30.4);
    expect(sessionDuration(result.summary)).toBeCloseTo(45.32);
    expect(result.previousSummary).toMatchObject({ views: 20, users: 2, sessions: 5 });
    expect(result.trend.map((p) => p.date)).toEqual(["2026-10-15", "2026-10-16"]);
    expect(result.trend[0]).toEqual({
      date: "2026-10-15",
      sessions: 2,
      engagementSeconds: 40,
      averageSessionSeconds: 70,
      views: 10,
      users: 2,
    });
    expect(result.pages[0]).toEqual({ label: "/insights/post/", value: 20, secondaryValue: 4 });
    expect(result.timeZone).toBe("Asia/Shanghai");
    expect(result.limited).toBe(false);
  });

  it("keeps real zero durations separate from absent denominators and missing data", () => {
    const data = fixture();
    data.reports[0].rows[0].metricValues = ["0", "0", "0", "0", "0"].map((value) => ({ value }));
    const summary = parseHistoricalAnalytics(data).summary!;
    expect(engagementPerUser(summary)).toBeNull();
    expect(sessionDuration(summary)).toBeNull();
    expect(engagementPerUser({ ...summary, users: 1 })).toBe(0);
    expect(sessionDuration({ ...summary, sessions: 1 })).toBe(0);
    expect(engagementPerUser(null)).toBeNull();
    expect(sessionDuration(null)).toBeNull();
  });

  it("uses another report's time zone if the total omits it or the zone is invalid", () => {
    const data = fixture();
    data.reports[0].metadata = { timeZone: "invalid" };
    expect(parseHistoricalAnalytics(data).timeZone).toBeNull();
    data.reports[1].metadata = { timeZone: "Asia/Shanghai" };
    expect(parseHistoricalAnalytics(data).timeZone).toBe("Asia/Shanghai");
  });

  it.each(["", "-1", "Infinity", "1e400", "1 min", " ", "NaN"])("rejects bad seconds %s", (value) => {
    const data = fixture();
    data.reports[1].rows[0].metricValues[3].value = value;
    expect(() => parseHistoricalAnalytics(data)).toThrow(AnalyticsError);
  });

  it("rejects fractional counts, repeated days and unexpected hourly rows", () => {
    const counts = fixture();
    counts.reports[0].rows[0].metricValues[0].value = "5.5";
    expect(() => parseHistoricalAnalytics(counts)).toThrow(AnalyticsError);
    const dates = fixture();
    dates.reports[1].rows[0].dimensionValues[0].value = "20261015";
    expect(() => parseHistoricalAnalytics(dates)).toThrow(AnalyticsError);
    dates.reports[1].dimensionHeaders[0].name = "dateHour";
    expect(() => parseHistoricalAnalytics(dates)).toThrow(AnalyticsError);
  });

  it("distinguishes valid empty reports, withheld realtime and a real zero", () => {
    const data = fixture();
    data.reports.forEach((r) => {
      r.rows = [];
    });
    expect(parseHistoricalAnalytics(data).summary).toBe(null);
    expect(parseHistoricalAnalytics(data).previousSummary).toBe(null);
    expect(parseRealtimeAnalytics(report([], ["activeUsers"]))).toBe(0);
    expect(parseRealtimeAnalytics(report([], ["activeUsers"], [], { emptyReason: "restricted" }))).toBe(
      null,
    );
    expect(parseRealtimeAnalytics(report([], ["activeUsers"], [[[], ["0"]]]))).toBe(0);
  });

  it("accepts GA4's kind-only empty realtime response, but rejects ambiguous empties", () => {
    expect(parseRealtimeAnalytics({ kind: "analyticsData#runRealtimeReport" })).toBe(0);
    expect(() => parseRealtimeAnalytics({})).toThrow(AnalyticsError);
    expect(() =>
      parseRealtimeAnalytics({ kind: "analyticsData#runRealtimeReport", rows: [{}] }),
    ).toThrow(AnalyticsError);
    expect(() => parseRealtimeAnalytics({ kind: "analyticsData#runReport" })).toThrow(AnalyticsError);
  });

  it("rejects malformed metrics, headers, missing reports and impossible dates", () => {
    expect(() => parseHistoricalAnalytics({})).toThrow(AnalyticsError);
    const badMetric = fixture();
    badMetric.reports[0].rows[0].metricValues[0].value = "NaN";
    expect(() => parseHistoricalAnalytics(badMetric)).toThrow(AnalyticsError);
    const badDate = fixture();
    badDate.reports[1].rows[0].dimensionValues[0].value = "20260230";
    expect(() => parseHistoricalAnalytics(badDate)).toThrow(AnalyticsError);
    expect(() => parseRealtimeAnalytics(report([], ["sessions"]))).toThrow(AnalyticsError);
  });

  it.each([
    [400, "invalidRequest"],
    [401, "expired"],
    [403, "permission"],
    [429, "quota"],
    [500, "network"],
  ])("maps HTTP %s without converting failures to zeros", async (status, code) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: Number(status) })));
    await expect(
      fetchHistoricalAnalytics("test-only", reportPeriod(7), new AbortController().signal),
    ).rejects.toMatchObject({ code });
  });

  it("detects a disabled API and propagates cancellation", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response('{"reason":"SERVICE_DISABLED"}', { status: 403 })),
    );
    await expect(
      fetchHistoricalAnalytics("test-only", reportPeriod(7), new AbortController().signal),
    ).rejects.toMatchObject({ code: "apiDisabled" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("Aborted", "AbortError")));
    const abort = new AbortController();
    abort.abort();
    await expect(fetchHistoricalAnalytics("test-only", reportPeriod(7), abort.signal)).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});

describe("aggregate audience & location-page reports", () => {
  it.each([7, 30, 90] as const)(
    "keeps the five-report batch and inclusive %s-day range independent of totals",
    (days) => {
      const request = audienceRequest(reportPeriod(days).current);
      expect(request.requests).toHaveLength(5);
      expect(request.requests.map((r) => r.dimensions.map((d) => d.name))).toEqual([
        ["country"],
        ["country", "region", "city"],
        ["deviceCategory"],
        ["browser"],
        ["sessionSourceMedium"],
      ]);
      expect(request.requests.map((r) => r.metrics[0].name)).toEqual([
        "activeUsers",
        "activeUsers",
        "activeUsers",
        "activeUsers",
        "sessions",
      ]);
      expect(
        request.requests.every(
          (r) =>
            r.dateRanges[0].startDate === `${days - 1}daysAgo` &&
            r.dateRanges[0].endDate === "today",
        ),
      ).toBe(true);
    },
  );

  it("preserves full geographic context, unknown fields, source names and actual counts", () => {
    const result = parseAudienceAnalytics(audienceFixture());
    expect(result.cities).toEqual([
      { label: "China · Shanghai · Shanghai", value: 3 },
      { label: "China · (not set) · (not set)", value: 1 },
    ]);
    expect(result.countries).toEqual([{ label: "China", value: 4 }]);
    expect(result.referrals).toEqual([{ label: "github.com / referral", value: 6 }]);
    expect(result.limited).toBe(false);
  });

  it("keeps restricted empty reports explicit and rejects malformed report shapes", () => {
    const empty = audienceFixture();
    empty.reports.forEach((r) => {
      r.rows = [];
    });
    empty.reports[1].metadata = { subjectToThresholding: true };
    expect(parseAudienceAnalytics(empty)).toMatchObject({
      countries: [],
      cities: [],
      limited: true,
    });
    expect(() => parseAudienceAnalytics({ reports: [] })).toThrow(AnalyticsError);
    const bad = audienceFixture();
    bad.reports[0].rows[0].metricValues[0].value = "-1";
    expect(() => parseAudienceAnalytics(bad)).toThrow(AnalyticsError);
    const wrong = audienceFixture();
    wrong.reports[1].dimensionHeaders.pop();
    expect(() => parseAudienceAnalytics(wrong)).toThrow(AnalyticsError);
  });

  it("fetches using only the supplied in-memory authorization", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(audienceFixture())));
    vi.stubGlobal("fetch", fetch);
    expect((await fetchAudienceAnalytics("test-only", reportPeriod(7).current, new AbortController().signal)).devices[0].value).toBe(3);
    expect(fetch.mock.calls[0][1]).toMatchObject({
      headers: { Authorization: "Bearer test-only" },
      credentials: "omit",
      cache: "no-store",
    });
  });

  it("queries one date with city, region, source, device, page and engagement", async () => {
    const date = { startDate: "2026-10-15", endDate: "2026-10-15" };
    const req = locationPagesRequest(date, "combined");
    expect(req.dateRanges).toEqual([date]);
    expect(req.dimensions.map((d) => d.name)).toEqual([
      "country", "region", "city", "deviceCategory", "sessionSourceMedium", "pagePath",
    ]);
    const parsed = parseLocationPagesAnalytics({ ...locationPagesFixture(), rowCount: 270 }, "combined");
    expect(parsed.totalRows).toBe(270);
    expect(parsed.entries).toEqual([{
      country: "China", region: "Guangdong", city: "Shenzhen", device: "mobile",
      source: "github.com / referral", pagePath: "/insights/post/",
      views: 7, users: 2, engagementSeconds: 90.5,
    }]);
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(locationPagesFixture())));
    vi.stubGlobal("fetch", fetch);
    const fetched = await fetchLocationPagesAnalytics("test-only", date, new AbortController().signal, "combined");
    expect(fetched.entries[0].views).toBe(7);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(req);
  });

  it("gets distinct users and durations at each grain without summing the breakdown", () => {
    const range = reportPeriod("month", "2026-10-15").current;
    const page = locationPagesRequest(range, "pages");
    const city = locationPagesRequest(range, "cities");
    expect(page.dimensions).toEqual([{ name: "pagePath" }]);
    expect(city.dimensions.map((d) => d.name)).toEqual(["country", "region", "city"]);
    const result = parseLocationPagesAnalytics(report(
      ["country", "region", "city"], city.metrics.map((m) => m.name),
      [[["China", "Guangdong", ""], ["12", "3", "78"]]], { subjectToThresholding: true },
    ), "cities");
    expect(engagementPerUser(result.entries[0])).toBe(26);
    expect(result.entries[0].city).toBe("(not set)");
    expect(result.limited).toBe(true);
    expect(() => parseLocationPagesAnalytics(locationPagesFixture(), "pages")).toThrow(AnalyticsError);
  });
});

describe("Google read-only authorization", () => {
  const valid = {
    access_token: "test-only",
    expires_in: 3600,
    token_type: "Bearer",
    scope: ANALYTICS_READONLY_SCOPE,
  };

  it("validates scope, token type and expiration", () => {
    expect(parseGoogleToken(valid, 1000)).toEqual({ value: "test-only", expiresAt: 3601000 });
    for (const change of [
      { scope: "openid" },
      { expires_in: 0 },
      { token_type: "other" },
      { error: "access_denied" },
    ]) {
      expect(() => parseGoogleToken({ ...valid, ...change })).toThrow(AnalyticsError);
    }
  });

  it("requests only readonly scope synchronously and handles denial", () => {
    const success = vi.fn();
    const failure = vi.fn();
    const request = vi.fn();
    const init = vi.fn((config) => {
      config.callback({ error: "access_denied" });
      return { requestAccessToken: request };
    });
    requestGoogleToken({ initTokenClient: init }, "public-client", success, failure);
    expect(init.mock.calls[0][0]).toMatchObject({
      scope: ANALYTICS_READONLY_SCOPE,
      include_granted_scopes: false,
    });
    expect(request).toHaveBeenCalledWith({ prompt: "" });
    expect(success).not.toHaveBeenCalled();
    expect(failure).toHaveBeenCalledWith(expect.objectContaining({ code: "authorization" }));
  });
});
