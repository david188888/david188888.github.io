import { analyticsConfig } from "@/config/analytics";

export type ReportDays = 0 | 7 | 30 | 90; // 0 = today only
export type AnalyticsErrorCode =
  | "expired"
  | "permission"
  | "apiDisabled"
  | "quota"
  | "network"
  | "invalidResponse"
  | "authorization"
  | "popup";

export class AnalyticsError extends Error {
  constructor(public readonly code: AnalyticsErrorCode) {
    super(code);
  }
}

export interface RankedValue {
  label: string;
  value: number;
  secondaryValue?: number;
}

export interface TrendPoint {
  date: string;
  label: string;
  views: number;
  users: number;
}

export type DailyViews = TrendPoint;

export interface TrafficSummary {
  views: number;
  users: number;
  sessions: number;
}

export interface HistoricalAnalytics {
  summary: TrafficSummary | null;
  previousSummary: TrafficSummary | null;
  trend: TrendPoint[];
  isHourly: boolean;
  pages: RankedValue[];
  sources: RankedValue[];
  timeZone: string | null;
  limited: boolean;
}

export interface AudienceAnalytics {
  countries: RankedValue[];
  cities: RankedValue[];
  devices: RankedValue[];
  browsers: RankedValue[];
  referrals: RankedValue[];
  limited: boolean;
}

export interface LocationPageEntry {
  country: string;
  city: string;
  device: string;
  pagePath: string;
  views: number;
  users: number;
}

export interface LocationPagesAnalytics {
  entries: LocationPageEntry[];
  limited: boolean;
}

const audienceReports = [
  { key: "countries", dimensions: ["country"], metric: "activeUsers", limit: "25" },
  { key: "cities", dimensions: ["country", "region", "city"], metric: "activeUsers", limit: "25" },
  { key: "devices", dimensions: ["deviceCategory"], metric: "activeUsers", limit: "10" },
  { key: "browsers", dimensions: ["browser"], metric: "activeUsers", limit: "10" },
  { key: "referrals", dimensions: ["sessionSourceMedium"], metric: "sessions", limit: "15" },
] as const;

type JsonObject = Record<string, unknown>;

function object(value: unknown): JsonObject {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AnalyticsError("invalidResponse");
  }
  return value as JsonObject;
}

function array(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new AnalyticsError("invalidResponse");
  return value;
}

function count(value: unknown): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new AnalyticsError("invalidResponse");
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) throw new AnalyticsError("invalidResponse");
  return parsed;
}

function report(value: unknown, dimensions: string[], metrics: string[]) {
  const source = object(value);
  const headers = (key: string) => array(source[key] ?? []).map((item) => object(item).name);
  if (
    JSON.stringify(headers("dimensionHeaders")) !== JSON.stringify(dimensions) ||
    JSON.stringify(headers("metricHeaders")) !== JSON.stringify(metrics)
  ) {
    throw new AnalyticsError("invalidResponse");
  }
  const rows = array(source.rows ?? []).map((item) => {
    const row = object(item);
    const labels = array(row.dimensionValues ?? []).map((cell) => {
      const label = object(cell).value;
      if (typeof label !== "string") throw new AnalyticsError("invalidResponse");
      return label;
    });
    const values = array(row.metricValues).map((cell) => count(object(cell).value));
    if (labels.length !== dimensions.length || values.length !== metrics.length) {
      throw new AnalyticsError("invalidResponse");
    }
    return { labels, values };
  });
  if (
    source.rowCount !== undefined &&
    (!Number.isSafeInteger(source.rowCount) || Number(source.rowCount) < rows.length)
  ) {
    throw new AnalyticsError("invalidResponse");
  }
  if (!rows.length && Number(source.rowCount ?? 0) > 0) {
    throw new AnalyticsError("invalidResponse");
  }
  const metadata = source.metadata === undefined ? {} : object(source.metadata);
  return { rows, metadata };
}

function isLimited(metadata: JsonObject) {
  return (
    metadata.subjectToThresholding === true ||
    metadata.dataLossFromOtherRow === true ||
    (Array.isArray(metadata.samplingMetadatas) && metadata.samplingMetadatas.length > 0) ||
    (Array.isArray(metadata.dataTruncationReasons) && metadata.dataTruncationReasons.length > 0) ||
    !!metadata.emptyReason ||
    !!metadata.schemaRestrictionResponse
  );
}

export function parseAudienceAnalytics(value: unknown): AudienceAnalytics {
  const reports = array(object(value).reports);
  if (reports.length !== audienceReports.length) {
    throw new AnalyticsError("invalidResponse");
  }
  const result: AudienceAnalytics = {
    countries: [],
    cities: [],
    devices: [],
    browsers: [],
    referrals: [],
    limited: false,
  };
  audienceReports.forEach(({ key, dimensions, metric }, index) => {
    const parsed = report(reports[index], [...dimensions], [metric]);
    result[key] = parsed.rows.map(({ labels, values: [value] }) => ({
      label: labels.map((label) => label.trim() || "(not set)").join(" · "),
      value,
    }));
    result.limited ||= isLimited(parsed.metadata);
  });
  return result;
}

// GA4 date ranges include both endpoints: 6daysAgo..today is seven days; 0 means today only.
const startDate = (days: ReportDays) => (days === 0 ? "today" : `${days - 1}daysAgo`);
const previousDateRange = (days: ReportDays) =>
  days === 0
    ? { startDate: "yesterday", endDate: "yesterday" }
    : { startDate: `${days * 2 - 1}daysAgo`, endDate: `${days}daysAgo` };

export function audienceRequest(days: ReportDays) {
  return {
    requests: audienceReports.map(({ dimensions, metric, limit }) => ({
      dateRanges: [{ startDate: startDate(days), endDate: "today" }],
      dimensions: dimensions.map((name) => ({ name })),
      metrics: [{ name: metric }],
      orderBys: [{ metric: { metricName: metric }, desc: true }],
      limit,
    })),
  };
}

function parseTrendReport(rawReport: unknown): { points: TrendPoint[]; isHourly: boolean; metadata: JsonObject } {
  const source = object(rawReport);
  const dimHeader = array(source.dimensionHeaders ?? []).map((item) => object(item).name)[0];
  const isHourly = dimHeader === "dateHour";
  const expectedDim = isHourly ? "dateHour" : "date";
  const parsed = report(rawReport, [expectedDim], ["screenPageViews", "activeUsers"]);

  const points = parsed.rows
    .map(({ labels: [raw], values: [views, users] }) => {
      if (isHourly) {
        if (!/^\d{10}$/.test(raw)) throw new AnalyticsError("invalidResponse");
        const datePart = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
        const hourPart = raw.slice(8, 10);
        const hour = Number(hourPart);
        const check = new Date(`${datePart}T00:00:00Z`);
        if (
          !Number.isFinite(check.getTime()) ||
          check.toISOString().slice(0, 10) !== datePart ||
          hour < 0 ||
          hour > 23
        ) {
          throw new AnalyticsError("invalidResponse");
        }
        return {
          date: `${datePart}T${hourPart}`,
          label: `${hourPart}:00`,
          views,
          users,
        };
      }

      if (!/^\d{8}$/.test(raw)) throw new AnalyticsError("invalidResponse");
      const date = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
      const check = new Date(`${date}T00:00:00Z`);
      if (!Number.isFinite(check.getTime()) || check.toISOString().slice(0, 10) !== date) {
        throw new AnalyticsError("invalidResponse");
      }
      return { date, label: date, views, users };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  if (new Set(points.map((point) => point.date)).size !== points.length) {
    throw new AnalyticsError("invalidResponse");
  }
  return { points, isHourly, metadata: parsed.metadata };
}

export function parseHistoricalAnalytics(value: unknown): HistoricalAnalytics {
  const reports = array(object(value).reports);
  if (reports.length !== 5) throw new AnalyticsError("invalidResponse");
  const total = report(reports[0], [], ["screenPageViews", "activeUsers", "sessions"]);
  const trendReport = parseTrendReport(reports[1]);
  const pages = report(reports[2], ["pagePath"], ["screenPageViews", "activeUsers"]);
  const sources = report(reports[3], ["sessionDefaultChannelGroup"], ["sessions", "activeUsers"]);
  const previousTotal = report(reports[4], [], ["screenPageViews", "activeUsers", "sessions"]);

  if (total.rows.length > 1 || previousTotal.rows.length > 1) {
    throw new AnalyticsError("invalidResponse");
  }

  const first = total.rows[0]?.values;
  const prevFirst = previousTotal.rows[0]?.values;
  const ranked = (rows: typeof pages.rows): RankedValue[] =>
    rows.map(({ labels: [label], values: [val, secondary] }) => ({
      label,
      value: val,
      secondaryValue: secondary,
    }));
  const metadata = [
    total.metadata,
    trendReport.metadata,
    pages.metadata,
    sources.metadata,
    previousTotal.metadata,
  ];

  return {
    summary: first ? { views: first[0], users: first[1], sessions: first[2] } : null,
    previousSummary: prevFirst
      ? { views: prevFirst[0], users: prevFirst[1], sessions: prevFirst[2] }
      : null,
    trend: trendReport.points,
    isHourly: trendReport.isHourly,
    pages: ranked(pages.rows),
    sources: ranked(sources.rows),
    timeZone: typeof total.metadata.timeZone === "string" ? total.metadata.timeZone : null,
    limited: metadata.some(isLimited),
  };
}

export function parseRealtimeAnalytics(value: unknown): number | null {
  const source = object(value);
  // With no realtime activity GA4 can return HTTP 200 with only its response
  // kind, omitting headers and rows. Accept exactly that observed empty shape;
  // a missing/malformed response must still fail instead of inventing a zero.
  if (source.kind === "analyticsData#runRealtimeReport" && Object.keys(source).length === 1) {
    return 0;
  }
  const realtime = report(value, [], ["activeUsers"]);
  if (realtime.rows.length > 1) throw new AnalyticsError("invalidResponse");
  if (realtime.metadata.emptyReason || realtime.metadata.subjectToThresholding === true) {
    return realtime.rows[0]?.values[0] ?? null;
  }
  return realtime.rows[0]?.values[0] ?? 0;
}

export function historicalRequest(days: ReportDays) {
  const dateRanges = [{ startDate: startDate(days), endDate: "today" }];
  const trendDimension = days === 0 ? "dateHour" : "date";
  return {
    requests: [
      {
        dateRanges,
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }, { name: "sessions" }],
      },
      {
        dateRanges,
        dimensions: [{ name: trendDimension }],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
        orderBys: [{ dimension: { dimensionName: trendDimension } }],
      },
      {
        dateRanges,
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: "20",
      },
      {
        dateRanges,
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }, { name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: "10",
      },
      {
        dateRanges: [previousDateRange(days)],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }, { name: "sessions" }],
      },
    ],
  };
}

async function postReport(
  method: string,
  token: string,
  body: unknown,
  signal: AbortSignal,
): Promise<unknown> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.addEventListener("abort", cancel, { once: true });
  if (signal.aborted) controller.abort();
  const timeout = setTimeout(cancel, 15000);
  try {
    const response = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${analyticsConfig.propertyId}:${method}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
        credentials: "omit",
      },
    );
    if (response.status === 401) throw new AnalyticsError("expired");
    if (response.status === 429) throw new AnalyticsError("quota");
    const data: unknown = await response.json().catch(() => {
      throw new AnalyticsError("invalidResponse");
    });
    if (response.status === 403) {
      const disabled = JSON.stringify(data).includes("SERVICE_DISABLED");
      throw new AnalyticsError(disabled ? "apiDisabled" : "permission");
    }
    if (!response.ok) throw new AnalyticsError("network");
    return data;
  } catch (error) {
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
    throw error instanceof AnalyticsError ? error : new AnalyticsError("network");
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", cancel);
  }
}

export async function fetchHistoricalAnalytics(
  token: string,
  days: ReportDays,
  signal: AbortSignal,
) {
  return parseHistoricalAnalytics(
    await postReport("batchRunReports", token, historicalRequest(days), signal),
  );
}

export async function fetchRealtimeAnalytics(token: string, signal: AbortSignal) {
  return parseRealtimeAnalytics(
    await postReport("runRealtimeReport", token, { metrics: [{ name: "activeUsers" }] }, signal),
  );
}

export async function fetchAudienceAnalytics(
  token: string,
  days: ReportDays,
  signal: AbortSignal,
) {
  return parseAudienceAnalytics(
    await postReport("batchRunReports", token, audienceRequest(days), signal),
  );
}

export function locationPagesRequest(days: ReportDays) {
  return {
    dateRanges: [{ startDate: startDate(days), endDate: "today" }],
    dimensions: [
      { name: "country" },
      { name: "city" },
      { name: "deviceCategory" },
      { name: "pagePath" },
    ],
    metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
    orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
    limit: "25",
  };
}

export function parseLocationPagesAnalytics(value: unknown): LocationPagesAnalytics {
  const parsed = report(
    value,
    ["country", "city", "deviceCategory", "pagePath"],
    ["screenPageViews", "activeUsers"],
  );

  const entries: LocationPageEntry[] = parsed.rows.map(({ labels, values }) => ({
    country: labels[0].trim() || "(not set)",
    city: labels[1].trim() || "(not set)",
    device: labels[2].trim() || "(not set)",
    pagePath: labels[3].trim() || "/",
    views: values[0],
    users: values[1],
  }));

  return {
    entries,
    limited: isLimited(parsed.metadata),
  };
}

export async function fetchLocationPagesAnalytics(
  token: string,
  days: ReportDays,
  signal: AbortSignal,
) {
  return parseLocationPagesAnalytics(
    await postReport("runReport", token, locationPagesRequest(days), signal),
  );
}
