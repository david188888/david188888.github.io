import { analyticsConfig } from "@/config/analytics";
import { propertyDate, type DateRange, type ReportPeriod } from "./report-dates";

export type AnalyticsErrorCode =
  | "expired"
  | "permission"
  | "apiDisabled"
  | "quota"
  | "network"
  | "invalidRequest"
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

export interface TrafficSummary {
  views: number;
  users: number;
  sessions: number;
  engagementSeconds: number;
  averageSessionSeconds: number;
}

export interface TrendPoint extends TrafficSummary {
  date: string;
}

export function engagementPerUser(row?: Pick<TrafficSummary, "users" | "engagementSeconds"> | null) {
  return row && row.users > 0 ? row.engagementSeconds / row.users : null;
}

export function sessionDuration(row?: TrafficSummary | null) {
  return row && row.sessions > 0 ? row.averageSessionSeconds : null;
}

export interface HistoricalAnalytics {
  summary: TrafficSummary | null;
  previousSummary: TrafficSummary | null;
  trend: TrendPoint[];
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

const locations = ["country", "region", "city"];
const detailDimensions = {
  combined: [...locations, "deviceCategory", "sessionSourceMedium", "pagePath"],
  pages: ["pagePath"],
  cities: locations,
};
export type DetailMode = keyof typeof detailDimensions;

export interface LocationPageEntry {
  country: string;
  region: string;
  city: string;
  device: string;
  source: string;
  pagePath: string;
  views: number;
  users: number;
  engagementSeconds: number;
}

export interface LocationPagesAnalytics {
  entries: LocationPageEntry[];
  limited: boolean;
  totalRows: number;
}

const summaryMetrics = [
  "screenPageViews", "activeUsers", "sessions", "userEngagementDuration", "averageSessionDuration",
];
const detailMetrics = ["screenPageViews", "activeUsers", "userEngagementDuration"];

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

function metricValue(name: string, raw: unknown): number {
  if (name !== "userEngagementDuration" && name !== "averageSessionDuration") return count(raw);
  if (
    typeof raw !== "string" ||
    !/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(raw) ||
    !Number.isFinite(Number(raw)) ||
    Number(raw) > Number.MAX_SAFE_INTEGER
  ) {
    throw new AnalyticsError("invalidResponse");
  }
  return Number(raw);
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
    const values = array(row.metricValues).map((cell, index) =>
      metricValue(metrics[index], object(cell).value),
    );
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
  return { rows, metadata, totalRows: Number(source.rowCount ?? rows.length) };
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

export function audienceRequest(range: DateRange) {
  return {
    requests: audienceReports.map(({ dimensions, metric, limit }) => ({
      dateRanges: [range],
      dimensions: dimensions.map((name) => ({ name })),
      metrics: [{ name: metric }],
      orderBys: [{ metric: { metricName: metric }, desc: true }],
      limit,
    })),
  };
}

function summary([views, users, sessions, engagementSeconds, averageSessionSeconds]: number[]): TrafficSummary {
  return { views, users, sessions, engagementSeconds, averageSessionSeconds };
}

function parseTrendReport(rawReport: unknown) {
  const parsed = report(rawReport, ["date"], summaryMetrics);
  const points = parsed.rows.map(({ labels: [raw], values }) => {
    if (!/^\d{8}$/.test(raw)) throw new AnalyticsError("invalidResponse");
    const date = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
    const check = new Date(`${date}T00:00:00Z`);
    if (!Number.isFinite(check.getTime()) || check.toISOString().slice(0, 10) !== date) {
      throw new AnalyticsError("invalidResponse");
    }
    return { date, ...summary(values) };
  }).sort((a, b) => a.date.localeCompare(b.date));

  if (new Set(points.map((point) => point.date)).size !== points.length) {
    throw new AnalyticsError("invalidResponse");
  }
  return { points, metadata: parsed.metadata };
}

export function parseHistoricalAnalytics(value: unknown): HistoricalAnalytics {
  const reports = array(object(value).reports);
  if (reports.length !== 5) throw new AnalyticsError("invalidResponse");
  const total = report(reports[0], [], summaryMetrics);
  const trendReport = parseTrendReport(reports[1]);
  const pages = report(reports[2], ["pagePath"], ["screenPageViews", "activeUsers"]);
  const sources = report(reports[3], ["sessionDefaultChannelGroup"], ["sessions", "activeUsers"]);
  const previousTotal = report(reports[4], [], summaryMetrics);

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
    summary: first ? summary(first) : null,
    previousSummary: prevFirst ? summary(prevFirst) : null,
    trend: trendReport.points,
    pages: ranked(pages.rows),
    sources: ranked(sources.rows),
    timeZone: metadata.map((row) => row.timeZone)
      .find((zone): zone is string => typeof zone === "string" && !!propertyDate(0, zone)) ?? null,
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

export function historicalRequest(period: ReportPeriod) {
  const dateRanges = [period.current];
  const metrics = summaryMetrics.map((name) => ({ name }));
  return {
    requests: [
      { dateRanges, metrics },
      {
        dateRanges,
        dimensions: [{ name: "date" }],
        metrics,
        orderBys: [{ dimension: { dimensionName: "date" } }],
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
        dateRanges: [period.previous],
        metrics,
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
    if (response.status === 400) throw new AnalyticsError("invalidRequest");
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
  period: ReportPeriod,
  signal: AbortSignal,
) {
  return parseHistoricalAnalytics(
    await postReport("batchRunReports", token, historicalRequest(period), signal),
  );
}

export async function fetchRealtimeAnalytics(token: string, signal: AbortSignal) {
  return parseRealtimeAnalytics(
    await postReport("runRealtimeReport", token, { metrics: [{ name: "activeUsers" }] }, signal),
  );
}

export async function fetchAudienceAnalytics(
  token: string,
  range: DateRange,
  signal: AbortSignal,
) {
  return parseAudienceAnalytics(
    await postReport("batchRunReports", token, audienceRequest(range), signal),
  );
}

// Query the chosen grain separately. Active users cannot be summed across
// pages, devices or regions to get unique visitors for a different grouping.
export function locationPagesRequest(range: DateRange, mode: DetailMode) {
  return {
    dateRanges: [range],
    dimensions: detailDimensions[mode].map((name) => ({ name })),
    metrics: detailMetrics.map((name) => ({ name })),
    orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
    limit: "200",
  };
}

export function parseLocationPagesAnalytics(value: unknown, mode: DetailMode): LocationPagesAnalytics {
  const dimensions = detailDimensions[mode];
  const parsed = report(value, dimensions, detailMetrics);
  const entries = parsed.rows.map(({ labels, values: [views, users, engagementSeconds] }) => {
    const field = (name: string) => labels[dimensions.indexOf(name)]?.trim() || "(not set)";
    return {
      country: field("country"),
      region: field("region"),
      city: field("city"),
      device: field("deviceCategory"),
      source: field("sessionSourceMedium"),
      pagePath: field("pagePath"),
      views,
      users,
      engagementSeconds,
    };
  });

  return { entries, limited: isLimited(parsed.metadata), totalRows: parsed.totalRows };
}

export async function fetchLocationPagesAnalytics(
  token: string,
  range: DateRange,
  signal: AbortSignal,
  mode: DetailMode,
) {
  return parseLocationPagesAnalytics(
    await postReport("runReport", token, locationPagesRequest(range, mode), signal),
    mode,
  );
}
