"use client";

import { useEffect, useRef, useState } from "react";
import { FiChevronRight } from "react-icons/fi";
import { engagementPerUser, type TrendPoint } from "@/lib/analytics/dashboard-data";
import { dayName, formatDuration, shortDate } from "./report-format";
import styles from "./TrendChart.module.css";

interface TrendChartProps {
  points: TrendPoint[];
  dates: string[];
  today: string | null;
  selectedDate: string | null;
  onSelect: (date: string) => void;
  locale: "zh" | "en";
}

interface Coord {
  x: number;
  y: number;
}

const WIDTH = 620;
const HEIGHT = 246;
const PAD = { top: 17, right: 13, bottom: 32, left: 38 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const BASELINE = HEIGHT - PAD.bottom;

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

function niceCeil(value: number): number {
  if (value <= 4) return Math.max(2, value);
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / magnitude;
  if (fraction <= 1) return magnitude;
  if (fraction <= 2) return 2 * magnitude;
  if (fraction <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

export function TrendChart({ points, dates, today, selectedDate, onSelect, locale }: TrendChartProps) {
  const [metric, setMetric] = useState<"users" | "views" | "both">("both");
  const [hover, setHover] = useState<string | null>(null);
  const [mobileChart, setMobileChart] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const en = locale === "en";
  const text = en
    ? {
        daily: "Daily traffic", chart: "Trend", date: "Date", users: "Visitors", views: "Views",
        duration: "Engagement / user", both: "Both", dayHint: "Select a date for details",
        empty: "No daily data for this period", missing: "No data",
      }
    : {
        daily: "每日访问", chart: "访问趋势", date: "日期", users: "访客", views: "浏览",
        duration: "人均互动", both: "双指标", dayHint: "选择日期查看明细",
        empty: "所选范围暂无每日数据", missing: "暂无数据",
      };
  const byDate = new Map(points.map((point) => [point.date, point]));
  const showUsers = metric !== "views";
  const showViews = metric !== "users";
  const max = niceCeil(Math.max(1, ...points.map((p) => Math.max(
    showUsers ? p.users : 0, showViews ? p.views : 0,
  ))));
  const x = (index: number) => PAD.left + PLOT_W * (dates.length < 2 ? 0.5 : index / (dates.length - 1));
  const y = (value: number) => BASELINE - (value / max) * (BASELINE - PAD.top);
  const focus = hover ?? selectedDate;
  const activeIndex = focus ? dates.indexOf(focus) : -1;
  const active = focus ? byDate.get(focus) : undefined;
  const activeX = x(activeIndex);
  const tickCount = dates.length <= 7 ? dates.length : 6;
  const tickIndices = Array.from({ length: tickCount }, (_, index) =>
    Math.round(index * (dates.length - 1) / Math.max(1, tickCount - 1)),
  );

  // Keep chart selection visible inside the day list without moving the page.
  useEffect(() => {
    const scroll = list.current;
    const row = scroll?.querySelector<HTMLTableRowElement>('tr[data-selected="true"]');
    if (!scroll || !row) return;
    const bounds = scroll.getBoundingClientRect();
    const { top, bottom } = row.getBoundingClientRect();
    const head = scroll.querySelector("thead")?.offsetHeight ?? 0;
    if (top < bounds.top + head) scroll.scrollTop += top - bounds.top - head;
    else if (bottom > bounds.bottom) scroll.scrollTop += bottom - bounds.bottom;
  }, [selectedDate, mobileChart]);

  function plot(name: "users" | "views") {
    // Draw independent segments. Missing data is a gap, not a zero on the baseline.
    const segments: Coord[][] = [];
    let current: Coord[] = [];
    dates.forEach((date, index) => {
      const point = byDate.get(date);
      if (!point) {
        current = [];
        return;
      }
      if (!current.length) segments.push(current);
      current.push({ x: x(index), y: y(point[name]) });
    });
    return (
      <g className={styles[name]}>
        {segments.map((coords, index) => {
          const line = buildSmoothLinePath(coords);
          return (
            <g key={index}>
              {coords.length > 1 && (
                <>
                  <path d={`${line} L ${coords[coords.length - 1].x} ${BASELINE} L ${coords[0].x} ${BASELINE} Z`}
                    fill="currentColor" opacity="0.065" />
                  <path d={line} fill="none" stroke="currentColor" strokeWidth={2.25} />
                </>
              )}
              {(dates.length <= 7 || coords.length === 1) && coords.map((point) =>
                <circle key={point.x} cx={point.x} cy={point.y} r={3.5} fill="currentColor" />,
              )}
            </g>
          );
        })}
        {active && activeIndex >= 0 && (
          <circle cx={activeX} cy={y(active[name])} r={5.5}
            fill="currentColor" stroke="var(--stats-card-bg)" strokeWidth="2" />
        )}
      </g>
    );
  }

  if (!dates.length) return <p className={styles.empty}>{text.empty}</p>;

  return (
    <div className={styles.wrapper} data-chart={mobileChart}>
      <div className={styles.mobileSwitch} role="group" aria-label={text.daily}>
        {[false, true].map((chart) => (
          <button type="button" key={String(chart)} aria-pressed={mobileChart === chart}
            onClick={() => setMobileChart(chart)}>
            {chart ? text.chart : text.daily}
          </button>
        ))}
      </div>

      <div className={styles.daily}>
        <div className={styles.header} data-picker={dates.length > 7}>
          <h2>{text.daily}</h2>
          {dates.length > 7 ? (
            <select
              className={styles.jump}
              aria-label={en ? "Jump to date" : "跳转日期"}
              value=""
              onChange={(event) => onSelect(event.target.value)}
            >
              <option value="" disabled>{en ? "Jump to date" : "跳转日期"}</option>
              {[...dates].reverse().map((date) => (
                <option value={date} key={date}>
                  {shortDate(date, locale)} · {dayName(date, today, locale)}
                </option>
              ))}
            </select>
          ) : <span>{text.dayHint}</span>}
        </div>
        <div className={styles.scroll} ref={list}>
          <table className={styles.table} aria-label={text.daily}>
            <thead><tr>
              <th scope="col">{text.date}</th>
              <th scope="col">{text.users}</th>
              <th scope="col">{text.views}</th>
              <th scope="col">{text.duration}</th>
            </tr></thead>
            <tbody>
              {[...dates].reverse().map((date) => {
                const row = byDate.get(date);
                const selected = date === selectedDate;
                return (
                  <tr key={date} data-selected={selected} data-hover={hover === date}
                    onMouseEnter={() => setHover(date)} onMouseLeave={() => setHover(null)}>
                    <th scope="row">
                      <button type="button" aria-pressed={selected}
                        aria-controls="traffic-detail" aria-label={`${date} · ${dayName(date, today, locale)}`}
                        onFocus={() => setHover(date)} onBlur={() => setHover(null)}
                        onClick={() => onSelect(date)}>
                        <time dateTime={date}>{date.slice(5).replace("-", "/")}</time>
                        <span>{dayName(date, today, locale)}</span>
                      </button>
                    </th>
                    <td>{row?.users.toLocaleString() ?? "—"}</td>
                    <td>{row?.views.toLocaleString() ?? "—"}</td>
                    <td>
                      {formatDuration(engagementPerUser(row), locale)}
                      <FiChevronRight size={13} aria-hidden="true" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.chart}>
        <div className={styles.header}>
          <h2>{text.chart}</h2>
          <div className={styles.segmented} role="group" aria-label={text.chart}>
            {(["both", "users", "views"] as const).map((mode) => (
              <button type="button" key={mode} aria-pressed={metric === mode}
                onClick={() => setMetric(mode)}>
                {mode !== "both" && <i className={styles[mode]} aria-hidden="true" />}
                {text[mode]}
              </button>
            ))}
          </div>
        </div>
        {points.length ? (
          <div className={styles.stage} onMouseLeave={() => setHover(null)}>
            <svg className={styles.svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={text.chart}>
              {[0, Math.round(max / 2), max].map((tick) => (
                <g key={tick}>
                  <line x1={PAD.left} y1={y(tick)} x2={WIDTH - PAD.right} y2={y(tick)}
                    stroke="var(--stats-border-strong)" strokeDasharray={tick ? "3 4" : undefined} />
                  <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end">
                    {tick.toLocaleString()}
                  </text>
                </g>
              ))}
              {activeIndex >= 0 && (
                <line x1={activeX} y1={PAD.top} x2={activeX} y2={BASELINE}
                  stroke="var(--stats-muted)" strokeDasharray="3 3" />
              )}
              {showViews && plot("views")}
              {showUsers && plot("users")}
              {tickIndices.map((idx) => (
                <text key={idx} x={x(idx)} y={HEIGHT - 6}
                  textAnchor={idx === 0 ? "start" : idx === dates.length - 1 ? "end" : "middle"}>
                  {dates[idx].slice(5).replace("-", "/")}
                </text>
              ))}
              {dates.map((date, idx) => {
                const start = idx === 0 ? 0 : (x(idx - 1) + x(idx)) / 2;
                const end = idx === dates.length - 1 ? WIDTH : (x(idx) + x(idx + 1)) / 2;
                return (
                  <rect key={date} x={start} y={0} width={end - start} height={HEIGHT}
                    fill="transparent" cursor="pointer"
                    onMouseEnter={() => setHover(date)} onClick={() => onSelect(date)} />
                );
              })}
            </svg>
            {focus && activeIndex >= 0 && (
              <div className={styles.readout}>
                <span>{shortDate(focus, locale)}</span>
                {active ? (
                  <>
                    {showUsers && <span><i className={styles.users} />{text.users} <b>{active.users.toLocaleString()}</b></span>}
                    {showViews && <span><i className={styles.views} />{text.views} <b>{active.views.toLocaleString()}</b></span>}
                  </>
                ) : text.missing}
              </div>
            )}
          </div>
        ) : <p className={styles.empty}>{text.empty}</p>}
      </div>
    </div>
  );
}
