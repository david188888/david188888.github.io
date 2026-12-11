"use client";

import { useMemo, useState } from "react";
import type { TrendPoint } from "@/lib/analytics/dashboard-data";
import styles from "./TrendChart.module.css";

type MetricSeries = "both" | "users" | "views";

interface TrendChartProps {
  points: TrendPoint[];
  isHourly: boolean;
  locale: "zh" | "en";
}

interface Coord {
  x: number;
  y: number;
}

const WIDTH = 760;
const HEIGHT = 250;
const PAD = { top: 20, right: 16, bottom: 32, left: 44 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

function buildContinuousSeries(points: TrendPoint[], isHourly: boolean): TrendPoint[] {
  if (points.length <= 1) return points;

  if (isHourly) {
    const byHour = new Map(points.map((p) => [p.label, p]));
    const datePrefix = points[0].date.slice(0, 10);
    const maxHour = Math.max(...points.map((p) => Number(p.date.slice(11, 13))));
    const filled: TrendPoint[] = [];
    for (let h = 0; h <= Math.max(maxHour, 23); h++) {
      const hh = String(h).padStart(2, "0");
      const label = `${hh}:00`;
      const hit = byHour.get(label);
      if (hit) {
        filled.push(hit);
      } else if (h <= maxHour) {
        filled.push({ date: `${datePrefix}T${hh}`, label, views: 0, users: 0 });
      }
    }
    return filled.length ? filled : points;
  }

  const byDate = new Map(points.map((p) => [p.date, p]));
  const startMs = Date.parse(`${points[0].date}T00:00:00Z`);
  const endMs = Date.parse(`${points[points.length - 1].date}T00:00:00Z`);
  const daySpan = Math.round((endMs - startMs) / 86400000);
  if (!Number.isFinite(daySpan) || daySpan <= 0 || daySpan > 120) return points;

  const filled: TrendPoint[] = [];
  for (let i = 0; i <= daySpan; i++) {
    const d = new Date(startMs + i * 86400000).toISOString().slice(0, 10);
    filled.push(byDate.get(d) ?? { date: d, label: d, views: 0, users: 0 });
  }
  return filled;
}

// Monotone cubic Hermite spline (Fritsch-Carlson) so curves never overshoot below 0.
function buildSmoothLinePath(coords: Coord[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  if (coords.length === 2) {
    return `M ${coords[0].x} ${coords[0].y} L ${coords[1].x} ${coords[1].y}`;
  }

  const n = coords.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const deltaX = coords[i + 1].x - coords[i].x || 1;
    const deltaY = coords[i + 1].y - coords[i].y;
    dx.push(deltaX);
    dy.push(deltaY);
    slopes.push(deltaY / deltaX);
  }

  const tangents: number[] = [slopes[0]];
  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents.push(0);
    } else {
      const common = dx[i - 1] + dx[i];
      tangents.push(
        (3 * common) / ((common + dx[i]) / slopes[i - 1] + (common + dx[i - 1]) / slopes[i]),
      );
    }
  }
  tangents.push(slopes[n - 2]);

  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const seg = dx[i] / 3;
    const cp1x = coords[i].x + seg;
    const cp1y = coords[i].y + tangents[i] * seg;
    const cp2x = coords[i + 1].x - seg;
    const cp2y = coords[i + 1].y - tangents[i + 1] * seg;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${coords[i + 1].x.toFixed(2)} ${coords[i + 1].y.toFixed(2)}`;
  }
  return d;
}

function formatShortDate(label: string, isHourly: boolean, locale: "zh" | "en"): string {
  if (isHourly) return label;
  const parsed = new Date(`${label}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return label;
  return parsed.toLocaleDateString(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function niceCeil(value: number): number {
  if (value <= 4) return Math.max(2, value);
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / magnitude;
  if (fraction <= 1) return magnitude;
  if (fraction <= 2) return 2 * magnitude;
  if (fraction <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

export function TrendChart({ points, isHourly, locale }: TrendChartProps) {
  const [seriesMode, setSeriesMode] = useState<MetricSeries>("both");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const text =
    locale === "zh"
      ? {
          title: isHourly ? "今日分时趋势" : "访问趋势",
          both: "双指标",
          users: "访客数",
          views: "浏览量",
          noData: "所选范围暂无趋势数据",
          tableToggle: "查看明细数据",
          dateCol: isHourly ? "时段" : "日期",
          usersCol: "活跃访客",
          viewsCol: "页面浏览",
        }
      : {
          title: isHourly ? "Today's hourly trend" : "Traffic trend",
          both: "Both",
          users: "Visitors",
          views: "Views",
          noData: "No trend data for this period",
          tableToggle: "View data table",
          dateCol: isHourly ? "Hour" : "Date",
          usersCol: "Visitors",
          viewsCol: "Views",
        };

  const series = useMemo(() => buildContinuousSeries(points, isHourly), [points, isHourly]);

  if (!series.length) {
    return (
      <div className={styles.empty}>
        <p>{text.noData}</p>
      </div>
    );
  }

  const showUsers = seriesMode === "users" || seriesMode === "both";
  const showViews = seriesMode === "views" || seriesMode === "both";

  const rawMax = Math.max(
    1,
    ...series.map((p) => Math.max(showViews ? p.views : 0, showUsers ? p.users : 0)),
  );
  const yMax = niceCeil(rawMax);
  const yTicks = [0, Math.round(yMax / 2), yMax];

  const xForIndex = (idx: number) =>
    series.length === 1
      ? PAD.left + PLOT_W / 2
      : PAD.left + (idx / (series.length - 1)) * PLOT_W;

  const yForValue = (val: number) => PAD.top + PLOT_H - (val / yMax) * PLOT_H;

  const viewCoords: Coord[] = series.map((p, idx) => ({
    x: xForIndex(idx),
    y: yForValue(p.views),
  }));
  const userCoords: Coord[] = series.map((p, idx) => ({
    x: xForIndex(idx),
    y: yForValue(p.users),
  }));

  const viewLinePath = buildSmoothLinePath(viewCoords);
  const userLinePath = buildSmoothLinePath(userCoords);
  const baselineY = PAD.top + PLOT_H;

  const areaPath = (coords: Coord[], line: string) =>
    coords.length >= 2
      ? `${line} L ${coords[coords.length - 1].x.toFixed(2)} ${baselineY} L ${coords[0].x.toFixed(2)} ${baselineY} Z`
      : "";

  const tickIndices = (() => {
    if (series.length === 1) return [0];
    const desired = Math.min(6, series.length);
    const step = (series.length - 1) / (desired - 1);
    const set = new Set<number>();
    for (let i = 0; i < desired; i++) set.add(Math.round(i * step));
    return Array.from(set);
  })();

  const activePoint = hoverIdx !== null ? series[hoverIdx] : null;
  const activeX = hoverIdx !== null ? xForIndex(hoverIdx) : 0;
  const tooltipLeftPct = Math.min(82, Math.max(18, (activeX / WIDTH) * 100));

  const hitWidth = series.length === 1 ? PLOT_W : PLOT_W / Math.max(1, series.length - 1);

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h3>{text.title}</h3>
          <div className={styles.legend}>
            {showUsers && (
              <span className={styles.legendItem}>
                <i className={`${styles.dot} ${styles.dotUsers}`} />
                {text.users}
              </span>
            )}
            {showViews && (
              <span className={styles.legendItem}>
                <i className={`${styles.dot} ${styles.dotViews}`} />
                {text.views}
              </span>
            )}
          </div>
        </div>
        <div className={styles.segmented} role="group" aria-label={text.title}>
          {(["both", "users", "views"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={seriesMode === mode ? styles.segActive : undefined}
              onClick={() => setSeriesMode(mode)}
            >
              {text[mode]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.chartStage} onMouseLeave={() => setHoverIdx(null)}>
        {activePoint && (
          <div className={styles.tooltip} style={{ left: `${tooltipLeftPct}%` }}>
            <div className={styles.tooltipDate}>
              {isHourly ? `${activePoint.date.slice(0, 10)} · ${activePoint.label}` : activePoint.date}
            </div>
            <div className={styles.tooltipRows}>
              {showUsers && (
                <div className={styles.tooltipRow}>
                  <span className={styles.tooltipLabel}>
                    <i className={`${styles.dot} ${styles.dotUsers}`} />
                    {text.usersCol}
                  </span>
                  <strong>{activePoint.users.toLocaleString()}</strong>
                </div>
              )}
              {showViews && (
                <div className={styles.tooltipRow}>
                  <span className={styles.tooltipLabel}>
                    <i className={`${styles.dot} ${styles.dotViews}`} />
                    {text.viewsCol}
                  </span>
                  <strong>{activePoint.views.toLocaleString()}</strong>
                </div>
              )}
            </div>
          </div>
        )}

        <svg
          className={styles.svg}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={text.title}
        >
          <defs>
            <linearGradient id="stats-views-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--stats-accent)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--stats-accent)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="stats-users-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--stats-accent-2)" stopOpacity="0.24" />
              <stop offset="100%" stopColor="var(--stats-accent-2)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = yForValue(tick);
            return (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={WIDTH - PAD.right}
                  y2={y}
                  className={tick === 0 ? styles.axisBase : styles.gridLine}
                />
                <text x={PAD.left - 8} y={y + 4} textAnchor="end" className={styles.axisLabel}>
                  {tick.toLocaleString()}
                </text>
              </g>
            );
          })}

          {series.length >= 2 && showViews && (
            <>
              <path d={areaPath(viewCoords, viewLinePath)} fill="url(#stats-views-grad)" />
              <path d={viewLinePath} className={styles.viewsLine} />
            </>
          )}

          {series.length >= 2 && showUsers && (
            <>
              <path d={areaPath(userCoords, userLinePath)} fill="url(#stats-users-grad)" />
              <path d={userLinePath} className={styles.usersLine} />
            </>
          )}

          {series.length === 1 && (
            <g>
              {showViews && (
                <circle
                  cx={viewCoords[0].x}
                  cy={viewCoords[0].y}
                  r={5}
                  className={styles.viewsPoint}
                />
              )}
              {showUsers && (
                <circle
                  cx={userCoords[0].x}
                  cy={userCoords[0].y}
                  r={5}
                  className={styles.usersPoint}
                />
              )}
            </g>
          )}

          {hoverIdx !== null && (
            <g className={styles.crosshairGroup}>
              <line
                x1={activeX}
                y1={PAD.top}
                x2={activeX}
                y2={baselineY}
                className={styles.crosshair}
              />
              {showViews && (
                <circle
                  cx={viewCoords[hoverIdx].x}
                  cy={viewCoords[hoverIdx].y}
                  r={5}
                  className={styles.viewsPointActive}
                />
              )}
              {showUsers && (
                <circle
                  cx={userCoords[hoverIdx].x}
                  cy={userCoords[hoverIdx].y}
                  r={5}
                  className={styles.usersPointActive}
                />
              )}
            </g>
          )}

          {tickIndices.map((idx) => (
            <text
              key={idx}
              x={xForIndex(idx)}
              y={HEIGHT - 8}
              textAnchor={
                series.length === 1
                  ? "middle"
                  : idx === 0
                    ? "start"
                    : idx === series.length - 1
                      ? "end"
                      : "middle"
              }
              className={styles.axisLabel}
            >
              {formatShortDate(series[idx].label, isHourly, locale)}
            </text>
          ))}

          {series.map((point, idx) => {
            const x = xForIndex(idx) - hitWidth / 2;
            const labelText = `${point.label}: ${point.views} ${text.viewsCol}, ${point.users} ${text.usersCol}`;
            return (
              <rect
                key={point.date}
                x={Math.max(PAD.left, x)}
                y={PAD.top}
                width={hitWidth}
                height={PLOT_H}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
              >
                <title>{labelText}</title>
              </rect>
            );
          })}
        </svg>
      </div>

      <details className={styles.tableDetails}>
        <summary>{text.tableToggle}</summary>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{text.dateCol}</th>
                <th>{text.usersCol}</th>
                <th>{text.viewsCol}</th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((point) => (
                <tr key={point.date}>
                  <td>{point.label}</td>
                  <td>{point.users.toLocaleString()}</td>
                  <td>{point.views.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
