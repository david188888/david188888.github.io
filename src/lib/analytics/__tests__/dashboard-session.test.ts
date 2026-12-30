import { afterEach, describe, expect, it, vi } from "vitest";
import { DashboardSession } from "../dashboard-session";
import {
  AnalyticsError,
  type AudienceAnalytics,
  type HistoricalAnalytics,
  type LocationPagesAnalytics,
} from "../dashboard-data";
import type { GoogleAccessToken, GoogleOAuth2 } from "../google-auth";

const data: HistoricalAnalytics = {
  summary: { views: 8, users: 2, sessions: 3, engagementSeconds: 91, averageSessionSeconds: 39 },
  previousSummary: { views: 4, users: 1, sessions: 2, engagementSeconds: 12, averageSessionSeconds: 8 },
  trend: [],
  pages: [],
  sources: [],
  timeZone: "UTC",
  limited: false,
};

const audienceData: AudienceAnalytics = {
  countries: [{ label: "China", value: 2 }],
  cities: [],
  devices: [],
  browsers: [],
  referrals: [],
  limited: false,
};

const locationPagesData: LocationPagesAnalytics = {
  entries: [],
  totalRows: 0,
  limited: false,
};

function setup() {
  let callback: (token: GoogleAccessToken) => void = () => {};
  const history = vi.fn().mockResolvedValue(data);
  const realtime = vi.fn().mockResolvedValue(1);
  const audience = vi.fn().mockResolvedValue(audienceData);
  const locationPages = vi.fn().mockResolvedValue(locationPagesData);
  const session = new DashboardSession({
    history,
    realtime,
    audience,
    locationPages,
    now: Date.now,
    authorize: (_api, _id, success) => {
      callback = success;
    },
  });
  const connect = () => {
    session.connect({} as GoogleOAuth2);
    callback({ value: "test-only", expiresAt: Date.now() + 3600000 });
  };
  return { session, history, realtime, audience, locationPages, connect, callback: () => callback };
}

const settle = async () => {
  await Promise.resolve();
  await Promise.resolve();
};

afterEach(() => vi.useRealTimers());

describe("in-memory dashboard lifecycle", () => {
  it("defaults to last 7 days", () => {
    const test = setup();
    expect(test.session.getSnapshot().days).toBe(7);
  });

  it("discards late OAuth callbacks after disconnect", () => {
    const test = setup();
    test.session.connect({} as GoogleOAuth2);
    const callback = test.callback();
    test.session.disconnect();
    callback({ value: "test-only", expiresAt: Date.now() + 3600000 });
    expect(test.session.getSnapshot().connection).toBe("disconnected");
    expect(test.history).not.toHaveBeenCalled();
  });

  it("ignores callbacks from an earlier connection and duplicate completion", async () => {
    const test = setup();
    test.session.connect({} as GoogleOAuth2);
    const earlier = test.callback();
    test.connect();
    const current = test.callback();
    earlier({ value: "old", expiresAt: Date.now() + 3600000 });
    current({ value: "duplicate", expiresAt: Date.now() + 3600000 });
    await settle();
    expect(test.history).toHaveBeenCalledTimes(1);
    expect(test.history.mock.calls[0][0]).toBe("test-only");
    test.session.dispose();
  });

  it("keeps valid history when realtime fails", async () => {
    const test = setup();
    test.realtime.mockRejectedValue(new AnalyticsError("quota"));
    test.connect();
    await settle();
    expect(test.session.getSnapshot().history.data).toEqual(data);
    expect(test.session.getSnapshot().realtime.error?.code).toBe("quota");
    test.session.dispose();
  });

  it("keeps overview and realtime data when audience detail fails", async () => {
    const test = setup();
    test.audience.mockRejectedValue(new AnalyticsError("quota"));
    test.connect();
    await settle();
    expect(test.session.getSnapshot().history.data).toEqual(data);
    expect(test.session.getSnapshot().realtime.data).toBe(1);
    expect(test.session.getSnapshot().audience.error?.code).toBe("quota");
    test.session.dispose();
  });

  it("discards audience responses from an old range or disconnected session", async () => {
    const test = setup();
    let resolveOld: (data: AudienceAnalytics) => void = () => {};
    test.audience.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOld = resolve;
        }),
    );
    test.connect();
    test.session.setDays(30);
    await settle();
    resolveOld({ ...audienceData, countries: [{ label: "stale", value: 999 }] });
    await settle();
    expect(test.session.getSnapshot().audience.data).toEqual(audienceData);
    test.session.disconnect();
    expect(test.session.getSnapshot().audience).toEqual({ status: "idle" });
    expect(test.session.getSnapshot().locationPages).toEqual({ status: "idle" });
  });

  it("expires and clears all report groups when audience authorization fails", async () => {
    const test = setup();
    test.audience.mockRejectedValue(new AnalyticsError("expired"));
    test.connect();
    await settle();
    expect(test.session.getSnapshot().connection).toBe("expired");
    expect(test.session.getSnapshot().history.data).toBeUndefined();
    expect(test.session.getSnapshot().audience.data).toBeUndefined();
    test.session.dispose();
  });

  it("aborts old ranges and ignores their later responses", async () => {
    const test = setup();
    let resolveOld: (data: HistoricalAnalytics) => void = () => {};
    test.history.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOld = resolve;
        }),
    );
    test.connect();
    const oldSignal = test.history.mock.calls[0][2];
    test.session.setDays(30);
    await settle();
    resolveOld({ ...data, summary: { ...data.summary!, views: 999, users: 999, sessions: 999 } });
    await settle();
    expect(oldSignal.aborted).toBe(true);
    expect(test.session.getSnapshot().days).toBe(30);
    expect(test.session.getSnapshot().history.data?.summary?.views).toBe(8);
    test.session.dispose();
  });

  it("clears reports and aborts requests before token expiry", async () => {
    vi.useFakeTimers();
    const test = setup();
    test.connect();
    await settle();
    expect(test.session.getSnapshot().history.data).toBeDefined();
    vi.advanceTimersByTime(3585000);
    expect(test.session.getSnapshot().connection).toBe("expired");
    expect(test.session.getSnapshot().history.data).toBeUndefined();
    expect(test.history.mock.calls[0][2].aborted).toBe(true);
  });

  it("expires the whole session on a 401, ignoring other pending reports", async () => {
    const test = setup();
    test.history.mockRejectedValue(new AnalyticsError("expired"));
    test.connect();
    await settle();
    expect(test.session.getSnapshot().connection).toBe("expired");
    expect(test.session.getSnapshot().realtime.data).toBeUndefined();
  });
});

describe("daily selection", () => {
  function dailySetup() {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-02T16:10:00Z"));
    const test = setup();
    test.history.mockResolvedValue({
      ...data,
      timeZone: "Asia/Shanghai",
      trend: ["2026-11-01", "2026-11-02", "2026-11-03"].map((date) => ({ date, ...data.summary! })),
    });
    return test;
  }

  it("opens yesterday in the property time zone and only refreshes the selected detail", async () => {
    const test = dailySetup();
    test.connect();
    await settle();
    const session = test.session;
    expect(session.getSnapshot()).toMatchObject({ today: "2026-11-03", selectedDate: "2026-11-02" });
    expect(test.locationPages.mock.calls[0][1]).toEqual({ startDate: "2026-11-02", endDate: "2026-11-02" });
    session.showDetail("2026-11-01", "cities");
    await settle();
    expect(test.locationPages.mock.calls[1][1]).toEqual({ startDate: "2026-11-01", endDate: "2026-11-01" });
    expect(test.locationPages.mock.calls[1][3]).toBe("cities");
    expect(test.history).toHaveBeenCalledTimes(1);
    expect(test.realtime).toHaveBeenCalledTimes(1);
    expect(test.audience).toHaveBeenCalledTimes(1);
    session.refresh();
    session.refresh();
    await settle();
    expect(test.history).toHaveBeenCalledTimes(2);
    expect(session.getSnapshot().selectedDate).toBe("2026-11-01");
    session.setDays("month");
    await settle();
    expect(test.history.mock.calls[2][1].current).toEqual({ startDate: "2026-11-01", endDate: "2026-11-03" });
    expect(test.audience.mock.calls[2][1]).toEqual(test.history.mock.calls[2][1].current);
    session.showDetail(null, "pages");
    expect(test.locationPages.mock.calls.at(-1)?.[1]).toEqual(test.history.mock.calls[2][1].current);
    session.dispose();
  });

  it("pins the full report to the overview date after midnight until a refresh", async () => {
    const test = dailySetup();
    vi.setSystemTime(new Date("2026-12-31T15:57:00Z"));
    test.connect();
    await settle();
    vi.setSystemTime(new Date("2026-12-31T16:02:00Z"));
    test.session.showDetail(null, "combined");
    expect(test.locationPages.mock.calls.at(-1)?.[1]).toEqual({
      startDate: "2026-12-25", endDate: "2026-12-31",
    });
    test.session.refresh();
    await settle();
    expect(test.history.mock.calls.at(-1)?.[1].current).toEqual({
      startDate: "2026-12-26", endDate: "2027-01-01",
    });
    expect(test.session.getSnapshot().selectedDate).toBeNull();
    test.session.dispose();
  });

  it("ignores superseded details, including a late error on a previous day", async () => {
    const test = dailySetup();
    let rejectOld!: (reason: AnalyticsError) => void;
    test.locationPages.mockImplementationOnce(() => new Promise((_, reject) => { rejectOld = reject; }));
    test.connect();
    await settle();
    test.session.showDetail("2026-11-01", "pages");
    rejectOld(new AnalyticsError("expired"));
    await settle();
    expect(test.locationPages.mock.calls[0][2].aborted).toBe(true);
    expect(test.session.getSnapshot()).toMatchObject({
      connection: "connected", selectedDate: "2026-11-01", detailMode: "pages",
      locationPages: { status: "success" },
    });
    test.session.setDays(30);
    expect(test.locationPages.mock.calls[1][2].aborted).toBe(true);
    await settle();
    test.session.disconnect();
    expect(test.locationPages.mock.calls.at(-1)?.[2].aborted).toBe(true);
    expect(test.session.getSnapshot()).toMatchObject({
      today: null, selectedDate: null, locationPages: { status: "idle" },
    });
  });

  it("keeps the daily list on a detail error and clears all data on an active 401", async () => {
    const test = dailySetup();
    test.locationPages.mockRejectedValueOnce(new AnalyticsError("quota"));
    test.connect();
    await settle();
    expect(test.session.getSnapshot().history.status).toBe("success");
    expect(test.session.getSnapshot().locationPages.error?.code).toBe("quota");
    test.locationPages.mockRejectedValueOnce(new AnalyticsError("expired"));
    test.session.showDetail("2026-11-02", "cities");
    await settle();
    expect(test.session.getSnapshot().connection).toBe("expired");
    expect(test.session.getSnapshot().history.data).toBeUndefined();
  });
});
