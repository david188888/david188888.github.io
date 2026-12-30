import { analyticsConfig } from "@/config/analytics";
import {
  AnalyticsError,
  fetchAudienceAnalytics,
  fetchHistoricalAnalytics,
  fetchLocationPagesAnalytics,
  fetchRealtimeAnalytics,
  type AudienceAnalytics,
  type HistoricalAnalytics,
  type LocationPagesAnalytics,
  type DetailMode,
} from "./dashboard-data";
import { calendarDates, propertyDate, reportPeriod, type ReportDays } from "./report-dates";
import { requestGoogleToken, type GoogleAccessToken, type GoogleOAuth2 } from "./google-auth";

export type Remote<T> = {
  status: "idle" | "loading" | "success" | "error";
  data?: T;
  error?: AnalyticsError;
  fetchedAt?: number;
};

export interface DashboardState {
  connection: "disconnected" | "authorizing" | "connected" | "expired";
  days: ReportDays;
  today: string | null;
  selectedDate: string | null;
  detailMode: DetailMode;
  error?: AnalyticsError;
  history: Remote<HistoricalAnalytics>;
  realtime: Remote<number | null>;
  audience: Remote<AudienceAnalytics>;
  locationPages: Remote<LocationPagesAnalytics>;
}

const initial: DashboardState = {
  connection: "disconnected",
  days: 7,
  today: null,
  selectedDate: null,
  detailMode: "combined",
  history: { status: "idle" },
  realtime: { status: "idle" },
  audience: { status: "idle" },
  locationPages: { status: "idle" },
};

const defaults = {
  history: fetchHistoricalAnalytics,
  realtime: fetchRealtimeAnalytics,
  audience: fetchAudienceAnalytics,
  locationPages: fetchLocationPagesAnalytics,
  authorize: requestGoogleToken,
  now: Date.now,
};

// Owns the in-memory token and invalidates both late OAuth callbacks and reports.
// No credentials or report rows are persisted by this controller.
export class DashboardSession {
  private state: DashboardState = initial;
  private token?: GoogleAccessToken;
  private generation = 0;
  private request = 0;
  private controller?: AbortController;
  private detailController?: AbortController;
  private timeZone: string | null = null;
  private timer?: ReturnType<typeof setTimeout>;
  private listeners = new Set<() => void>();

  constructor(private dependencies = defaults) {}

  getSnapshot = () => this.state;
  getServerSnapshot = () => initial;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private update(next: DashboardState) {
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }

  private cancel() {
    this.request++;
    this.controller?.abort();
    this.detailController?.abort();
  }

  private clear(connection: DashboardState["connection"]) {
    this.generation++;
    this.cancel();
    clearTimeout(this.timer);
    this.token = undefined;
    this.timeZone = null;
    this.update({ ...initial, connection });
  }

  disconnect = () => this.clear("disconnected");
  dispose = () => this.clear("disconnected");

  checkExpiry = () => {
    if (this.token && this.token.expiresAt - 15000 <= this.dependencies.now()) {
      this.clear("expired");
    }
  };

  connect = (api: GoogleOAuth2) => {
    this.clear("authorizing");
    const generation = this.generation;
    const fail = (error: AnalyticsError) => {
      if (generation === this.generation && this.state.connection === "authorizing") {
        this.update({ ...this.state, connection: "disconnected", error });
      }
    };
    try {
      this.dependencies.authorize(
        api,
        analyticsConfig.oauthClientId,
        (token) => {
          if (generation !== this.generation || this.state.connection !== "authorizing") return;
          this.token = token;
          this.update({ ...this.state, connection: "connected", error: undefined });
          this.timer = setTimeout(
            () => this.checkExpiry(),
            Math.max(0, token.expiresAt - this.dependencies.now() - 15000),
          );
          this.refresh();
        },
        fail,
      );
    } catch {
      fail(new AnalyticsError("popup"));
    }
  };

  setDays = (days: ReportDays) => {
    if (days === this.state.days || (days === "month" && !this.state.today)) return;
    this.refreshRange(days);
  };

  // Only the detail report changes when selecting a day or a grouping.
  // Keep its cancellation independent from the overview, audience and realtime.
  showDetail = (date: string | null, mode: DetailMode) => {
    this.checkExpiry();
    const token = this.token;
    const { history, days, today } = this.state;
    if (!token || history.status === "loading") return;
    if (date && !calendarDates(days, today, history.data?.trend ?? []).includes(date)) return;
    this.detailController?.abort();
    const controller = new AbortController();
    this.detailController = controller;
    const range = date ? { startDate: date, endDate: date } : reportPeriod(days, today).current;
    this.update({
      ...this.state,
      selectedDate: date,
      detailMode: mode,
      locationPages: { status: "loading" },
    });

    void this.dependencies.locationPages(token.value, range, controller.signal, mode).then(
      (data) => {
        if (controller.signal.aborted) return;
        this.update({
          ...this.state,
          locationPages: { status: "success", data, fetchedAt: this.dependencies.now() },
        });
      },
      (error) => {
        if (controller.signal.aborted) return;
        const problem = error instanceof AnalyticsError ? error : new AnalyticsError("network");
        if (problem.code === "expired") this.clear("expired");
        else this.update({ ...this.state, locationPages: { status: "error", error: problem } });
      },
    );
  };

  refresh = () => {
    if (this.state.history.status !== "loading") this.refreshRange(this.state.days);
  };

  private refreshRange(days: ReportDays) {
    this.checkExpiry();
    const token = this.token;
    if (!token) return;
    this.cancel();
    const request = this.request;
    const generation = this.generation;
    const controller = new AbortController();
    this.controller = controller;
    const started = this.dependencies.now();
    const today = propertyDate(started, this.timeZone);
    const period = reportPeriod(days, today);
    const previousDate = this.state.days === days && this.state.history.data
      ? this.state.selectedDate
      : undefined;

    this.update({
      ...this.state,
      days,
      today,
      selectedDate: null,
      history: { status: "loading" },
      realtime: { status: "loading" },
      audience: { status: "loading" },
      locationPages: { status: "idle" },
    });

    const current = () =>
      request === this.request && generation === this.generation && !controller.signal.aborted;

    const success = <K extends "realtime" | "audience">(
      key: K,
      data: DashboardState[K]["data"],
    ) => {
      if (current()) {
        this.update({
          ...this.state,
          [key]: { status: "success", data, fetchedAt: this.dependencies.now() },
        });
      }
    };

    const failure = (
      key: "history" | "realtime" | "audience",
      error: unknown,
    ) => {
      if (!current()) return;
      const problem = error instanceof AnalyticsError ? error : new AnalyticsError("network");
      if (problem.code === "expired") this.clear("expired");
      else this.update({ ...this.state, [key]: { status: "error", error: problem } });
    };

    void this.dependencies.history(token.value, period, controller.signal).then(
      (data) => {
        if (!current()) return;
        if (data.timeZone) this.timeZone = data.timeZone;
        const reportToday = propertyDate(started, this.timeZone);
        const dates = calendarDates(days, reportToday, data.trend);
        const latestFullDay = [...data.trend].reverse().find(
          (point) => point.date !== reportToday && dates.includes(point.date),
        );
        const date = previousDate === null || (previousDate && dates.includes(previousDate))
          ? previousDate
          : latestFullDay?.date ?? dates[dates.length - 1] ?? null;
        this.update({
          ...this.state,
          today: reportToday,
          selectedDate: date,
          history: { status: "success", data, fetchedAt: this.dependencies.now() },
        });
        if (current()) this.showDetail(date, this.state.detailMode);
      },
      (error) => {
        failure("history", error);
        if (current()) this.showDetail(null, this.state.detailMode);
      },
    );
    void this.dependencies
      .realtime(token.value, controller.signal)
      .then((data) => success("realtime", data), (error) => failure("realtime", error));
    void this.dependencies
      .audience(token.value, period.current, controller.signal)
      .then((data) => success("audience", data), (error) => failure("audience", error));
  }
}
