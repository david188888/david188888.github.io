"use client";

import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiExternalLink } from "react-icons/fi";
import { analyticsConfig } from "@/config/analytics";
import type { Locale } from "@/i18n/locales";
import {
  engagementPerUser, sessionDuration, type DetailMode, type LocationPageEntry,
} from "@/lib/analytics/dashboard-data";
import type { DashboardState } from "@/lib/analytics/dashboard-session";
import { formatCountryLabel } from "@/lib/analytics/geo-labels";
import { resolvePageInfo, type PageTitleDirectory } from "@/lib/analytics/page-titles";
import { dayName, formatDeviceName, formatDuration, shortDate } from "./report-format";
import styles from "./TrafficDetails.module.css";

const copy = {
  zh: {
    title: "访问明细", full: "查看整个时段", previous: "前一天", next: "后一天",
    combined: "访问明细", pages: "按页面", cities: "按地区",
    users: "访客", views: "浏览", sessions: "会话", avg: "平均会话时长", duration: "人均互动时长",
    page: "访问页面", location: "城市与地区", source: "来源与设备",
    direct: "直接访问", unknown: "未知", loading: "正在读取访问明细…",
    empty: "这段时间没有可显示的访问明细。", retry: "重试",
    limit: "GA4 可能因隐私阈值或抽样省略了部分数据。",
    note: "每行是同一组条件下的汇总，同一访客可能出现在多行。地区由网络位置估算。",
    timing: "时长怎么算？",
    explanation: "人均互动时长是网页在前台获得焦点的总时长，除以活跃访客数。平均会话时长由 GA4 按会话统计，可能包含网页未在前台的时间。两者都无法精确衡量阅读时间。",
    prevPage: "上一页", nextPage: "下一页",
    guide: "如何查看单个访客的访问记录？", open: "打开 GA4 探索模板库",
    instructions: "确认当前媒体资源是 David Homepage，选择「用户分层图表」（User explorer），设置日期后点开一个用户标识。按时间查看 page_view 事件，展开事件可查页面信息。",
    privacy: "标识通常对应浏览器或设备，不能确认真实身份。相邻事件的时间差也不能当作阅读时长。",
  },
  en: {
    title: "Traffic details", full: "Full period", previous: "Previous day", next: "Next day",
    combined: "Breakdown", pages: "By page", cities: "By location",
    users: "Visitors", views: "Views", sessions: "Sessions", avg: "Avg. session duration",
    duration: "Engagement / user", page: "Page", location: "City & region", source: "Source & device",
    direct: "Direct", unknown: "Unknown", loading: "Loading traffic details…",
    empty: "No traffic details available for this period.", retry: "Retry",
    limit: "Privacy thresholds or sampling may limit these results.",
    note: "One visitor can appear in multiple groups. Locations are estimated from network data.",
    timing: "How is time measured?",
    explanation: "Engagement per user divides total time with the page in focus by active visitors. GA4 averages session duration across sessions, including time the page may be out of focus. Neither measures exact reading time.",
    prevPage: "Previous page", nextPage: "Next page",
    guide: "How do I see one visitor’s activity?", open: "Open GA4 template gallery",
    instructions: "Check that David Homepage is selected. Choose User explorer, set the date range and select a user ID. Open page_view events in the timeline to see page details.",
    privacy: "An ID usually represents a browser or device. It cannot confirm a person’s identity. Time between events does not measure reading time.",
  },
};

const missing = (value: string) => !value || value === "(not set)";

export function VisitorGuide({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return (
    <details className={styles.guide}>
      <summary>{text.guide}</summary>
      <p>{text.instructions}</p>
      <p>{text.privacy}</p>
      <a href={analyticsConfig.exploreTemplatesUrl} target="_blank" rel="noopener noreferrer">
        {text.open} <FiExternalLink size={13} aria-hidden="true" />
      </a>
    </details>
  );
}

function DetailRow({ row, locale, pageTitles, mode }: {
  row: LocationPageEntry;
  locale: Locale;
  pageTitles: PageTitleDirectory;
  mode: DetailMode;
}) {
  const text = copy[locale];
  const country = formatCountryLabel(row.country, locale);
  const city = missing(row.city) ? "" : row.city;
  const region = missing(row.region) || row.region === city ? "" : row.region;
  const place = [...new Set([city, region, missing(row.country) ? "" : country.name].filter(Boolean))];
  const page = missing(row.pagePath) ? null : resolvePageInfo(row.pagePath, pageTitles, locale);
  const source = missing(row.source) ? text.unknown
    : row.source === "(direct) / (none)" ? text.direct : row.source;
  return (
    <tr>
      {mode !== "cities" && (
        <td className={styles.page}>
          {page?.isKnownRoute ? (
            <a href={page.normalizedPath} target="_blank" rel="noopener noreferrer">{page.title}</a>
          ) : <span>{page?.title ?? text.unknown}</span>}
          {page && <small>{page.normalizedPath}</small>}
        </td>
      )}
      {mode !== "pages" && (
        <td className={styles.location}>
          <span>{place[0] ?? text.unknown}</span>
          {place.length > 1 && <small>{place.slice(1).join(" · ")}</small>}
        </td>
      )}
      {mode === "combined" && (
        <td className={styles.source}>
          <span>{source}</span>
          <small>{formatDeviceName(row.device, locale, text.unknown)}</small>
        </td>
      )}
      <td className={styles.value}><span>{text.users}</span>{row.users.toLocaleString()}</td>
      <td className={styles.value}><span>{text.views}</span>{row.views.toLocaleString()}</td>
      <td className={styles.value}><span>{text.duration}</span>{formatDuration(engagementPerUser(row), locale)}</td>
    </tr>
  );
}

const PAGE_SIZE = 8;

function DetailRows({ entries, totalRows, locale, pageTitles, mode }: {
  entries: LocationPageEntry[];
  totalRows: number;
  locale: Locale;
  pageTitles: PageTitleDirectory;
  mode: DetailMode;
}) {
  const [page, setPage] = useState(0);
  const text = copy[locale];
  const start = page * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, entries.length);
  return (
    <>
      <table className={styles.table} aria-label={text[mode]} data-mode={mode}>
        <thead><tr>
          {mode !== "cities" && <th scope="col" className={styles.page}>{text.page}</th>}
          {mode !== "pages" && <th scope="col" className={styles.location}>{text.location}</th>}
          {mode === "combined" && <th scope="col" className={styles.source}>{text.source}</th>}
          <th scope="col" className={styles.value}>{text.users}</th>
          <th scope="col" className={styles.value}>{text.views}</th>
          <th scope="col" className={styles.value}>{text.duration}</th>
        </tr></thead>
        <tbody>
          {entries.slice(start, end).map((row, index) => (
            <DetailRow key={start + index} row={row} locale={locale} pageTitles={pageTitles} mode={mode} />
          ))}
        </tbody>
      </table>
      {(entries.length > PAGE_SIZE || totalRows > entries.length) && (
        <div className={styles.pagination}>
          <span aria-live="polite">{start + 1}–{end} / {entries.length}</span>
          {totalRows > entries.length && (
            <span>{locale === "en" ? `Top ${entries.length} of ${totalRows} by views`
              : `共 ${totalRows} 组，按浏览量显示前 ${entries.length} 组`}</span>
          )}
          <button type="button" disabled={!page} onClick={() => setPage(page - 1)}>{text.prevPage}</button>
          <button type="button" disabled={end >= entries.length} onClick={() => setPage(page + 1)}>{text.nextPage}</button>
        </div>
      )}
    </>
  );
}

interface TrafficDetailsProps {
  locale: Locale;
  state: DashboardState;
  dates: string[];
  periodLabel: string;
  pageTitles: PageTitleDirectory;
  error?: string;
  onChange: (date: string | null, mode: DetailMode) => void;
}

export function TrafficDetails({
  locale, state, dates, periodLabel, pageTitles, error, onChange,
}: TrafficDetailsProps) {
  const { today, selectedDate: date, locationPages, detailMode: mode } = state;
  const { data, status } = locationPages;
  const text = copy[locale];
  const index = date ? dates.indexOf(date) : -1;
  const point = state.history.data?.trend.find((item) => item.date === date);
  const range = date ? `${shortDate(date, locale)} · ${dayName(date, today, locale)}` : periodLabel;
  const dailyMetrics = [
    [text.users, point?.users.toLocaleString()], [text.views, point?.views.toLocaleString()],
    [text.sessions, point?.sessions.toLocaleString()],
    [text.avg, formatDuration(sessionDuration(point), locale)],
    [text.duration, formatDuration(engagementPerUser(point), locale)],
  ];

  return (
    <section id="traffic-detail" className={styles.detail} aria-labelledby="detail-title">
      <div className={styles.header}>
        <div className={styles.title}>
          <h2 id="detail-title" aria-live="polite">{range}</h2>
          {state.days !== 0 && date && (
            <>
              <button type="button" aria-label={text.previous} disabled={index <= 0}
                onClick={() => onChange(dates[index - 1], mode)}><FiChevronLeft aria-hidden="true" /></button>
              <button type="button" aria-label={text.next} disabled={index < 0 || index >= dates.length - 1}
                onClick={() => onChange(dates[index + 1], mode)}><FiChevronRight aria-hidden="true" /></button>
              <button type="button" className={styles.full} onClick={() => onChange(null, mode)}>{text.full}</button>
            </>
          )}
        </div>
        <div className={styles.modes} role="group" aria-label={text.title}>
          {(["combined", "pages", "cities"] as const).map((key) => (
            <button type="button" key={key} aria-pressed={key === mode}
              onClick={() => key !== mode && onChange(date, key)}>{text[key]}</button>
          ))}
        </div>
      </div>
      {date && state.days !== 0 && (
        <dl className={styles.dailyMetrics}>
          {dailyMetrics.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value ?? "—"}</dd></div>
          ))}
        </dl>
      )}
      <div aria-busy={status === "loading"}>
        {status === "loading" && <p className={styles.empty} role="status">{text.loading}</p>}
        {status === "error" && (
          <p role="alert" className={styles.empty}>
            {error} <button type="button" onClick={() => onChange(date, mode)}>{text.retry}</button>
          </p>
        )}
        {data?.limited && <p className={styles.limited}>{text.limit}</p>}
        {data && (data.entries.length ? (
          <DetailRows key={`${date}-${mode}`} entries={data.entries} totalRows={data.totalRows}
            pageTitles={pageTitles} locale={locale} mode={mode} />
        ) : <p className={styles.empty}>{text.empty}</p>)}
      </div>
      <div className={styles.notes}>
        <span>{text.note}</span>
        <details><summary>{text.timing}</summary><p>{text.explanation}</p></details>
      </div>
    </section>
  );
}
