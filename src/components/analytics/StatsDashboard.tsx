"use client";

import Script from "next/script";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  FiActivity,
  FiArrowLeft,
  FiExternalLink,
  FiGlobe,
  FiMonitor,
  FiRefreshCw,
  FiSliders,
  FiSmartphone,
  FiTablet,
} from "react-icons/fi";
import { analyticsConfig } from "@/config/analytics";
import type { Locale } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";
import {
  engagementPerUser, sessionDuration, type AnalyticsError, type RankedValue,
} from "@/lib/analytics/dashboard-data";
import { calendarDates, type ReportDays } from "@/lib/analytics/report-dates";
import { DashboardSession } from "@/lib/analytics/dashboard-session";
import { formatCountryLabel } from "@/lib/analytics/geo-labels";
import {
  mergePagesByContent,
  resolvePageInfo,
  type PageTitleDirectory,
} from "@/lib/analytics/page-titles";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { BrowserExclusionControl } from "./BrowserExclusionControl";
import { TrendChart } from "./TrendChart";
import { TrafficDetails, VisitorGuide } from "./TrafficDetails";
import { formatDeviceName, formatDuration } from "./report-format";
import { WorldMap } from "./WorldMap";
import styles from "./StatsDashboard.module.css";

const copy = {
  zh: {
    title: "站点访问统计",
    backHome: "返回主页",
    connect: "连接 Google Analytics",
    connecting: "等待 Google 授权…",
    disconnect: "断开连接",
    refresh: "刷新",
    settings: "设置",
    intro: "连接 Google 账号，按天查看访客、页面、地区、来源和互动时长。仅申请 GA4 只读权限，报表只保留在当前页面。",
    missing: "站内看板正在配置中，请先点击右上角前往 Google Analytics 后台查看。",
    scriptLoading: "正在加载 Google 授权组件…",
    scriptError: "Google 授权组件加载失败，请检查网络或广告拦截插件后刷新页面。",
    expired: "Google 授权已过期，请重新连接。",
    today: "今天",
    days7: "近 7 天",
    month: "本月",
    monthUnavailable: "需先获取 GA4 报表时区",
    prevMonth: "上月同期",
    ranking: "全站概览",
    engagement: "人均互动时长",
    averageSession: "平均会话时长",
    gateTitle: "查看每日访问明细",
    days30: "近 30 天",
    days90: "近 90 天",
    loading: "加载中…",
    noData: "所选范围暂无数据",
    users: "活跃访客",
    views: "页面浏览",
    sessions: "访问会话",
    liveRange: "最近 30 分钟",
    perUser: "人均",
    perSession: "每次会话",
    pageUnit: "页",
    vsPrev: "上一周期",
    pagesTitle: "他们关心哪些页面",
    mergeToggle: "合并中/英",
    rawPathToggle: "按原始路径",
    viewUnit: "浏览",
    userUnit: "访客",
    sourcesTitle: "流量从哪来",
    channelsTab: "渠道分组",
    referralsTab: "具体来源",
    sessionUnit: "会话",
    geoTitle: "访客来自哪里",
    countriesTab: "国家 / 地区",
    citiesTab: "城市",
    envTitle: "设备与浏览器",
    devicesTab: "设备",
    browsersTab: "浏览器",
    unknown: "未知",
    zone: "报表时区",
    fetched: "更新于",
    unknownZone: "未返回",
    limited: "结果可能不完整（受 GA4 隐私阈值或抽样限制）。",
    delay: "今日数据可能仍在处理中。",
    errors: {
      expired: "授权已过期，请重新连接。",
      permission: "当前账号没有此 GA4 媒体资源的读取权限，或未允许读取统计数据。请换用有权限的账号连接。",
      apiDisabled: "Google 项目尚未启用 Analytics Data API。",
      quota: "Google API 请求额度暂时受限，请稍后刷新。",
      network: "读取失败或请求超时，请检查网络后刷新。",
      invalidRequest: "GA4 无法处理这组查询，请切换日期或分组后重试。",
      invalidResponse: "Google 返回的数据不完整，暂时无法展示，请稍后重试。",
      authorization: "未完成只读授权，请重新连接并允许读取统计数据。",
      popup: "Google 授权窗口未能完成，请允许弹窗后重试。",
    },
  },
  en: {
    title: "Site Analytics",
    backHome: "Back home",
    connect: "Connect Google Analytics",
    connecting: "Waiting for Google…",
    disconnect: "Disconnect",
    refresh: "Refresh",
    settings: "Settings",
    intro: "See visitors, pages, traffic sources, locations and engagement by day. Connect a Google account with read-only GA4 access. Reports stay in this page’s memory.",
    missing: "The inline dashboard is being configured. You can open Google Analytics directly instead.",
    scriptLoading: "Loading Google authorization…",
    scriptError: "Google authorization failed to load. Check your connection or blockers and reload.",
    expired: "Google authorization expired. Please reconnect.",
    today: "Today",
    days7: "7d",
    month: "This month",
    monthUnavailable: "Waiting for the GA4 reporting time zone",
    prevMonth: "Last month to date",
    ranking: "Site overview",
    engagement: "Engagement / user",
    averageSession: "Avg. session duration",
    gateTitle: "View daily traffic details",
    days30: "30d",
    days90: "90d",
    loading: "Loading…",
    noData: "No data for this period",
    users: "Active visitors",
    views: "Page views",
    sessions: "Sessions",
    liveRange: "Last 30 minutes",
    perUser: "avg",
    perSession: "avg",
    pageUnit: "pages",
    vsPrev: "Previous",
    pagesTitle: "Top pages & articles",
    mergeToggle: "Merge ZH/EN",
    rawPathToggle: "By path",
    viewUnit: "views",
    userUnit: "visitors",
    sourcesTitle: "Traffic sources",
    channelsTab: "Channels",
    referralsTab: "Source / medium",
    sessionUnit: "sessions",
    geoTitle: "Where visitors come from",
    countriesTab: "Countries",
    citiesTab: "Cities",
    envTitle: "Devices & browsers",
    devicesTab: "Devices",
    browsersTab: "Browsers",
    unknown: "Unknown",
    zone: "Time zone",
    fetched: "Updated",
    unknownZone: "Not provided",
    limited: "Results may be incomplete due to GA4 privacy thresholds or sampling.",
    delay: "Today’s data may still be processing.",
    errors: {
      expired: "Authorization expired. Please reconnect.",
      permission: "This account lacks access to this GA4 property, or Analytics access was not granted.",
      apiDisabled: "Analytics Data API is not enabled for the Google project.",
      quota: "Google API quota is temporarily limited. Try refreshing later.",
      network: "The request failed or timed out. Check your connection and refresh.",
      invalidRequest: "GA4 could not process this report. Try a different date or grouping.",
      invalidResponse: "Google returned an incomplete response. Please try again later.",
      authorization: "Read-only authorization was not completed. Reconnect and allow access.",
      popup: "The Google authorization window could not complete. Allow popups and try again.",
    },
  },
};

type Text = typeof copy.zh | typeof copy.en;

function shareOf(value: number, total?: number) {
  return total && value <= total ? `${Math.round(100 * value / total)}%` : null;
}

function Problem({ error, text }: { error?: AnalyticsError; text: Text }) {
  return error ? (
    <p role="alert" className={styles.notice}>
      {text.errors[error.code]}
    </p>
  ) : null;
}

function DeltaPill({
  current,
  previous,
}: {
  current?: number | null;
  previous?: number | null;
}) {
  if (current == null || previous == null || previous === 0) return null;
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.abs(pct) >= 10 ? Math.round(pct) : Number(pct.toFixed(1));
  if (rounded === 0) {
    return <span className={`${styles.deltaBadge} ${styles.deltaFlat}`}>0%</span>;
  }
  const positive = pct > 0;
  return (
    <span className={`${styles.deltaBadge} ${positive ? styles.deltaPos : styles.deltaNeg}`}>
      {positive ? "↑" : "↓"} {Math.abs(rounded)}%
    </span>
  );
}

function DeviceIcon({ device }: { device: string }) {
  const normalized = device.toLowerCase();
  if (normalized === "mobile") return <FiSmartphone size={13} aria-hidden="true" />;
  if (normalized === "tablet") return <FiTablet size={13} aria-hidden="true" />;
  return <FiMonitor size={13} aria-hidden="true" />;
}

function formatCityLabel(raw: string, locale: "zh" | "en", unknownLabel: string): {
  title: string;
  subtitle: string;
  flag: string;
} {
  const parts = raw.split(" · ");
  const rawCountry = parts[0] ?? "";
  const rawRegion = parts[1] ?? "";
  const rawCity = parts[2] ?? "";
  const countryInfo = formatCountryLabel(rawCountry, locale);
  const cleanCity = rawCity && rawCity !== "(not set)" ? rawCity : "";
  const cleanRegion =
    rawRegion && rawRegion !== "(not set)" && rawRegion !== cleanCity ? rawRegion : "";

  if (!cleanCity && !cleanRegion) {
    return {
      title: `${countryInfo.name} · ${unknownLabel}`,
      subtitle: countryInfo.name,
      flag: countryInfo.flag,
    };
  }
  const primary = cleanCity || cleanRegion;
  const secondary = [cleanCity && cleanRegion ? cleanRegion : "", countryInfo.name]
    .filter(Boolean)
    .join(" · ");
  return { title: primary, subtitle: secondary, flag: countryInfo.flag };
}

interface StatsDashboardProps {
  locale: Locale;
  pageTitles?: PageTitleDirectory;
  settingsAnchorId?: string;
}

export function StatsDashboard({
  locale,
  pageTitles = {},
  settingsAnchorId = "stats-settings",
}: StatsDashboardProps) {
  const lang = locale === "en" ? "en" : "zh";
  const text = copy[lang];
  const { stats } = getMessages(locale).pages;
  const [session] = useState(() => new DashboardSession());
  const state = useSyncExternalStore(
    session.subscribe,
    session.getSnapshot,
    session.getServerSnapshot,
  );
  const [script, setScript] = useState<"loading" | "ready" | "error">("loading");
  const [mergePages, setMergePages] = useState(true);
  const [sourceTab, setSourceTab] = useState<"channels" | "referrals">("channels");
  const [geoTab, setGeoTab] = useState<"countries" | "cities">("countries");
  const [envTab, setEnvTab] = useState<"devices" | "browsers">("devices");
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  const configured = !!analyticsConfig.oauthClientId;

  useEffect(() => {
    if (!configured || script !== "loading") return;
    const timer = setTimeout(() => setScript("error"), 15000);
    return () => clearTimeout(timer);
  }, [configured, script]);

  useEffect(() => {
    const check = () => session.checkExpiry();
    document.addEventListener("visibilitychange", check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      session.dispose();
    };
  }, [session]);

  const connected = state.connection === "connected";
  // A token alone does not prove read access to this specific property.
  const reportRead = connected && [
    state.history, state.realtime, state.audience, state.locationPages,
  ].some((report) => report.status === "success");
  const history = state.history.data;
  const audience = state.audience.data;
  const dates = calendarDates(state.days, state.today, history?.trend ?? []);
  const isAnyLoading =
    state.history.status === "loading" ||
    state.audience.status === "loading" ||
    state.realtime.status === "loading" ||
    state.locationPages.status === "loading";

  const fmtNum = (value: number | undefined | null) =>
    value == null ? "—" : value.toLocaleString(lang === "en" ? "en-US" : "zh-CN");

  const mergedPages = useMemo(
    () => (history ? mergePagesByContent(history.pages, pageTitles, locale) : []),
    [history, pageTitles, locale],
  );

  const homeHref = lang === "en" ? "/en/" : "/";
  const periods: { days: ReportDays; label: string }[] = [
    { days: 0, label: text.today },
    { days: 7, label: text.days7 },
    { days: "month", label: text.month },
    { days: 30, label: text.days30 },
    { days: 90, label: text.days90 },
  ];

  const viewsPerUser =
    history?.summary && history.summary.users > 0
      ? (history.summary.views / history.summary.users).toFixed(1)
      : null;
  const viewsPerSession =
    history?.summary && history.summary.sessions > 0
      ? (history.summary.views / history.summary.sessions).toFixed(1)
      : null;

  const periodLabel = periods.find((item) => item.days === state.days)!.label;
  const previousLabel = state.days === "month" ? text.prevMonth : text.vsPrev;
  const current = history?.summary;
  const previous = history?.previousSummary;
  const metrics = [
    {
      label: text.users, value: current?.users, previous: previous?.users,
      foot: previous ? `${previousLabel} ${fmtNum(previous.users)}` : periodLabel,
    },
    {
      label: text.views, value: current?.views, previous: previous?.views,
      foot: viewsPerUser ? `${text.perUser} ${viewsPerUser} ${text.pageUnit}` : null,
    },
    {
      label: text.sessions, value: current?.sessions, previous: previous?.sessions,
      foot: viewsPerSession ? `${text.perSession} ${viewsPerSession} ${text.pageUnit}` : null,
    },
    {
      label: text.averageSession, value: sessionDuration(current), duration: true,
      foot: previous ? `${previousLabel} ${formatDuration(sessionDuration(previous), lang)}` : null,
    },
    {
      label: text.engagement, value: engagementPerUser(current), duration: true,
      foot: previous ? `${previousLabel} ${formatDuration(engagementPerUser(previous), lang)}` : null,
    },
  ];

  const sourceRows: RankedValue[] =
    sourceTab === "channels" ? (history?.sources ?? []) : (audience?.referrals ?? []);

  const envRows: RankedValue[] =
    envTab === "devices" ? (audience?.devices ?? []) : (audience?.browsers ?? []);

  function selectDay(date: string) {
    if (date !== state.selectedDate) session.showDetail(date, state.detailMode);
    const detail = document.getElementById("traffic-detail");
    if (detail && detail.getBoundingClientRect().top > window.innerHeight - 260) {
      window.scrollBy({
        top: detail.getBoundingClientRect().top - Math.min(385, window.innerHeight * 0.45),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }

  return (
    <section className={styles.dashboard} aria-labelledby="inline-stats-title">
      {configured && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={() => setScript(window.google?.accounts.oauth2 ? "ready" : "error")}
          onError={() => setScript("error")}
        />
      )}

      {/* Top Navigation & Controls */}
      <header className={styles.topBar}>
        <div className={styles.brandGroup}>
          {/* Start a fresh document so non-excluded visitors resume normal tracking. */}
          <a href={homeHref} className={styles.backLink}>
            <FiArrowLeft size={13} aria-hidden="true" />
            {text.backHome}
          </a>
          <div className={styles.titleRow}>
            <h1 id="inline-stats-title">{text.title}</h1>
            <span className={styles.domainBadge}>
              {connected && state.realtime.data != null ? (
                <>
                  <span className={styles.liveDot} aria-hidden="true" />
                  {text.liveRange} · <b>{fmtNum(state.realtime.data)}</b> {text.userUnit}
                </>
              ) : analyticsConfig.hostname}
            </span>
          </div>
        </div>

        <div className={styles.topActions}>
          {connected && (
            <>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={session.refresh}
                disabled={state.history.status === "loading"}
                aria-label={text.refresh}
                title={text.refresh}
              >
                <FiRefreshCw
                  size={14}
                  className={isAnyLoading ? styles.spin : undefined}
                  aria-hidden="true"
                />
                <span>{text.refresh}</span>
              </button>
              <button type="button" className={styles.btnSecondary} onClick={session.disconnect}>
                {text.disconnect}
              </button>
            </>
          )}

          <a href={`#${settingsAnchorId}`} className={styles.iconBtn} title={text.settings} aria-label={text.settings}>
            <FiSliders size={14} aria-hidden="true" />
            <span>{text.settings}</span>
          </a>

          <a
            href={analyticsConfig.dashboardUrl}
            title={stats.openDashboard}
            aria-label={stats.openDashboard}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconBtn}
          >
            <span>{stats.openDashboard.replace(/\s*↗$/, "")}</span>
            <FiExternalLink size={13} aria-hidden="true" />
          </a>

          <span className={styles.themeWrap}>
            <ThemeToggle />
          </span>
        </div>
      </header>

      <BrowserExclusionControl locale={locale} reportRead={reportRead} />

      {/* Connection Status / Auth Errors */}
      <div className={styles.messages} aria-live="polite">
        {configured && script === "loading" && !connected && (
          <p className={styles.notice}>{text.scriptLoading}</p>
        )}
        {configured && script === "error" && !connected && (
          <p role="alert" className={styles.notice}>
            {text.scriptError}
          </p>
        )}
        {state.connection === "expired" && <p className={styles.notice}>{text.expired}</p>}
        <Problem error={state.error} text={text} />
        <Problem error={state.realtime.error} text={text} />
      </div>

      {/* Disconnected Gate Card */}
      {!connected && (
        <div className={styles.connectCard}>
          <div className={styles.connectIcon}>
            <FiActivity size={22} aria-hidden="true" />
          </div>
          <h2>{text.gateTitle}</h2>
          <p>{configured ? text.intro : text.missing}</p>
          <div className={styles.connectActions}>
            <button
              type="button"
              className={styles.btnPrimary}
              disabled={!configured || script !== "ready" || state.connection === "authorizing"}
              onClick={() => {
                if (window.google) session.connect(window.google.accounts.oauth2);
              }}
            >
              {state.connection === "authorizing" ? text.connecting : text.connect}
            </button>
            {state.connection === "authorizing" && (
              <button type="button" className={styles.btnSecondary} onClick={session.disconnect}>
                {text.disconnect}
              </button>
            )}
          </div>
          <VisitorGuide locale={locale} />
        </div>
      )}

      {/* Connected Dashboard */}
      {connected && (
        <>
          <div className={styles.periodRow}>
            <div className={styles.segmented} role="group" aria-label={lang === "en" ? "Report period" : "统计范围"}>
              {periods.map(({ days, label }) => (
                <button key={days} type="button"
                  aria-pressed={state.days === days}
                  disabled={days === "month" && !state.today}
                  title={days === "month" && !state.today ? text.monthUnavailable : undefined}
                  className={state.days === days ? styles.segActive : undefined}
                  onClick={() => session.setDays(days)}>
                  {label}
                </button>
              ))}
            </div>
            <div className={styles.range}>
              {state.today && dates.length > 0 && (
                <span>{dates.length > 1 ? `${dates[0]} – ` : ""}{state.today}</span>
              )}
              {history?.timeZone && <span>{history.timeZone}</span>}
            </div>
          </div>

          <dl className={styles.kpiGrid} aria-label={periodLabel} aria-busy={state.history.status === "loading"}>
            {metrics.map((item) => (
              <div className={styles.kpiCard} key={item.label}>
                <dt className={styles.kpiLabel}>{item.label}</dt>
                <dd className={styles.kpiValue}>
                  {item.duration ? formatDuration(item.value ?? null, lang) : fmtNum(item.value)}
                  <DeltaPill current={item.value} previous={item.previous} />
                </dd>
                <dd className={styles.kpiFoot}>
                  {state.history.status === "loading" ? text.loading : item.foot ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
          <Problem error={state.history.error} text={text} />
          {history?.limited && <p className={styles.notice}>{text.limited}</p>}

          <div className={`${styles.panel} ${styles.dailyPanel}`}>
            {history && state.days !== 0 && (
              <TrendChart
                key={state.days}
                points={history.trend}
                dates={dates}
                today={state.today}
                selectedDate={state.selectedDate}
                onSelect={selectDay}
                locale={lang}
              />
            )}
            {state.history.status === "loading" ? (
              <p role="status" className={styles.emptyState}>{text.loading}</p>
            ) : (
              <TrafficDetails
                state={state}
                locale={locale}
                pageTitles={pageTitles}
                dates={dates}
                periodLabel={periodLabel}
                error={state.locationPages.error ? text.errors[state.locationPages.error.code] : undefined}
                onChange={session.showDetail}
              />
            )}
            <VisitorGuide locale={locale} />
          </div>

          <div className={styles.overview}>
            <h2>{periodLabel} · {text.ranking}</h2>
            <span>{text.delay}</span>
          </div>

          {/* 3. Top Pages + Traffic Sources */}
          {history && (
            <div className={styles.grid12}>
              {/* Top Pages (7 cols) */}
              <section className={`${styles.panel} ${styles.col7}`}>
                <div className={styles.panelHeader}>
                  <h2>{text.pagesTitle}</h2>
                  <div className={styles.panelTabs} role="group" aria-label={text.pagesTitle}>
                    <button
                      type="button"
                      className={mergePages ? styles.tabActive : undefined}
                      onClick={() => setMergePages(true)}
                    >
                      {text.mergeToggle}
                    </button>
                    <button
                      type="button"
                      className={!mergePages ? styles.tabActive : undefined}
                      onClick={() => setMergePages(false)}
                    >
                      {text.rawPathToggle}
                    </button>
                  </div>
                </div>

                {mergePages ? (
                  mergedPages.length ? (
                    <ol className={styles.barList}>
                      {mergedPages.slice(0, 10).map((row) => {
                        const maxViews = Math.max(1, mergedPages[0]?.views ?? 1);
                        const share = shareOf(row.views, current?.views);
                        return (
                          <li key={row.canonicalPath} className={styles.barRow}>
                            <div
                              className={styles.barFill}
                              style={{ width: `${(row.views / maxViews) * 100}%` }}
                              aria-hidden="true"
                            />
                            <div className={styles.barMain}>
                              <div className={styles.barTitleRow}>
                                <a
                                  href={row.primaryPath}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`${styles.barTitle} ${styles.barTitleLink}`}
                                >
                                  {row.title}
                                </a>
                                {row.locales.map((loc) => (
                                  <span key={loc} className={styles.localeTag}>
                                    {loc}
                                  </span>
                                ))}
                              </div>
                              <span className={styles.barSub}>{row.primaryPath}</span>
                            </div>
                            <div className={styles.barStats}>
                              <span className={styles.barPrimaryVal}>
                                {row.views.toLocaleString()} <small>{text.viewUnit}</small>
                              </span>
                              <span className={styles.barSecondaryVal}>
                                {row.users != null && `${row.users.toLocaleString()} ${text.userUnit}`}
                                {row.users != null && share && " · "}{share}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className={styles.emptyState}>{text.noData}</p>
                  )
                ) : history.pages.length ? (
                  <ol className={styles.barList}>
                    {history.pages.slice(0, 10).map((row, idx) => {
                      const info = resolvePageInfo(row.label, pageTitles, locale);
                      const maxViews = Math.max(1, history.pages[0]?.value ?? 1);
                      const share = shareOf(row.value, current?.views);
                      return (
                        <li key={`${row.label}-${idx}`} className={styles.barRow}>
                          <div
                            className={styles.barFill}
                            style={{ width: `${(row.value / maxViews) * 100}%` }}
                            aria-hidden="true"
                          />
                          <div className={styles.barMain}>
                            <div className={styles.barTitleRow}>
                              <a
                                href={info.normalizedPath}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${styles.barTitle} ${styles.barTitleLink}`}
                              >
                                {info.title}
                              </a>
                              <span className={styles.localeTag}>{info.localeBadge}</span>
                            </div>
                            <span className={styles.barSub}>{row.label}</span>
                          </div>
                          <div className={styles.barStats}>
                            <span className={styles.barPrimaryVal}>
                              {row.value.toLocaleString()} <small>{text.viewUnit}</small>
                            </span>
                            {row.secondaryValue != null && (
                              <span className={styles.barSecondaryVal}>
                                {row.secondaryValue.toLocaleString()} {text.userUnit}{share && ` · ${share}`}
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className={styles.emptyState}>{text.noData}</p>
                )}
              </section>

              {/* Traffic Sources (5 cols) */}
              <section className={`${styles.panel} ${styles.col5}`}>
                <div className={styles.panelHeader}>
                  <h2>{text.sourcesTitle}</h2>
                  <div className={styles.panelTabs} role="group" aria-label={text.sourcesTitle}>
                    <button
                      type="button"
                      className={sourceTab === "channels" ? styles.tabActive : undefined}
                      onClick={() => setSourceTab("channels")}
                    >
                      {text.channelsTab}
                    </button>
                    <button
                      type="button"
                      className={sourceTab === "referrals" ? styles.tabActive : undefined}
                      onClick={() => setSourceTab("referrals")}
                    >
                      {text.referralsTab}
                    </button>
                  </div>
                </div>

                {sourceTab === "referrals" && state.audience.status === "loading" ? (
                  <p className={styles.emptyState}>{text.loading}</p>
                ) : sourceRows.length ? (
                  <ol className={styles.barList}>
                    {sourceRows.slice(0, 10).map((row, idx) => {
                      const maxVal = Math.max(1, sourceRows[0]?.value ?? 1);
                      const pct = shareOf(row.value, current?.sessions);
                      const label =
                        row.label === "(not set)" || row.label === "" ? text.unknown : row.label;
                      return (
                        <li key={`${row.label}-${idx}`} className={styles.barRow}>
                          <div
                            className={`${styles.barFill} ${styles.barFillSecondary}`}
                            style={{ width: `${(row.value / maxVal) * 100}%` }}
                            aria-hidden="true"
                          />
                          <div className={styles.barMain}>
                            <span className={styles.barTitle}>{label}</span>
                          </div>
                          <div className={styles.barStats}>
                            <span className={styles.barPrimaryVal}>
                              {row.value.toLocaleString()} <small>{text.sessionUnit}</small>
                            </span>
                            <span className={styles.barSecondaryVal}>{pct}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className={styles.emptyState}>{text.noData}</p>
                )}
              </section>
            </div>
          )}

          {/* 4. Geographic Distribution (Map + Synced Country/City Ranking) */}
          <section className={styles.panel} aria-labelledby="geo-section-title">
            <div className={styles.panelHeader}>
              <h2 id="geo-section-title" className={styles.titleRow}>
                <FiGlobe size={16} aria-hidden="true" />
                <span>{text.geoTitle}</span>
              </h2>
              <div className={styles.panelTabs} role="group" aria-label={text.geoTitle}>
                <button
                  type="button"
                  className={geoTab === "countries" ? styles.tabActive : undefined}
                  onClick={() => setGeoTab("countries")}
                >
                  {text.countriesTab}
                </button>
                <button
                  type="button"
                  className={geoTab === "cities" ? styles.tabActive : undefined}
                  onClick={() => setGeoTab("cities")}
                >
                  {text.citiesTab}
                </button>
              </div>
            </div>

            {state.audience.status === "loading" && (
              <p className={styles.emptyState}>{text.loading}</p>
            )}
            <Problem error={state.audience.error} text={text} />

            {audience && (
              <div className={styles.geoGrid}>
                <WorldMap
                  countries={audience.countries}
                  cities={audience.cities}
                  locale={lang}
                  hoveredCountry={hoveredCountry}
                  onHoverCountry={setHoveredCountry}
                />

                <div>
                  {geoTab === "countries" ? (
                    audience.countries.length ? (
                      <ol className={styles.barList}>
                        {audience.countries.slice(0, 10).map((row, idx) => {
                          const info = formatCountryLabel(row.label, lang);
                          const maxVal = Math.max(1, audience.countries[0]?.value ?? 1);
                          const pct = shareOf(row.value, current?.users);
                          const isActive = hoveredCountry === row.label;
                          return (
                            <li
                              key={`${row.label}-${idx}`}
                              className={`${styles.barRow} ${isActive ? styles.barRowActive : ""}`}
                              onMouseEnter={() => setHoveredCountry(row.label)}
                              onMouseLeave={() => setHoveredCountry(null)}
                            >
                              <div
                                className={styles.barFill}
                                style={{ width: `${(row.value / maxVal) * 100}%` }}
                                aria-hidden="true"
                              />
                              <div className={styles.barMain}>
                                <div className={styles.barTitleRow}>
                                  <span aria-hidden="true">{info.flag}</span>
                                  <span className={styles.barTitle}>{info.name}</span>
                                </div>
                              </div>
                              <div className={styles.barStats}>
                                <span className={styles.barPrimaryVal}>
                                  {row.value.toLocaleString()}
                                </span>
                                <span className={styles.barSecondaryVal}>{pct}</span>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    ) : (
                      <p className={styles.emptyState}>{text.noData}</p>
                    )
                  ) : audience.cities.length ? (
                    <ol className={styles.barList}>
                      {audience.cities.slice(0, 10).map((row, idx) => {
                        const info = formatCityLabel(row.label, lang, text.unknown);
                        const maxVal = Math.max(1, audience.cities[0]?.value ?? 1);
                        const pct = shareOf(row.value, current?.users);
                        return (
                          <li key={`${row.label}-${idx}`} className={styles.barRow}>
                            <div
                              className={styles.barFill}
                              style={{ width: `${(row.value / maxVal) * 100}%` }}
                              aria-hidden="true"
                            />
                            <div className={styles.barMain}>
                              <div className={styles.barTitleRow}>
                                <span aria-hidden="true">{info.flag}</span>
                                <span className={styles.barTitle}>{info.title}</span>
                              </div>
                              <span className={styles.barSub}>{info.subtitle}</span>
                            </div>
                            <div className={styles.barStats}>
                              <span className={styles.barPrimaryVal}>
                                {row.value.toLocaleString()}
                              </span>
                              <span className={styles.barSecondaryVal}>{pct}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className={styles.emptyState}>{text.noData}</p>
                  )}
                </div>
              </div>
            )}
          </section>

          <section className={`${styles.panel} ${styles.environment}`}>
            <div className={styles.panelHeader}>
              <h2>{text.envTitle}</h2>
              <div className={styles.panelTabs} role="group" aria-label={text.envTitle}>
                <button
                  type="button"
                  className={envTab === "devices" ? styles.tabActive : undefined}
                  onClick={() => setEnvTab("devices")}
                >
                  {text.devicesTab}
                </button>
                <button
                  type="button"
                  className={envTab === "browsers" ? styles.tabActive : undefined}
                  onClick={() => setEnvTab("browsers")}
                >
                  {text.browsersTab}
                </button>
              </div>
            </div>

            {audience ? (
              envRows.length ? (
                <ol className={styles.barList}>
                  {envRows.slice(0, 8).map((row, idx) => {
                    const maxVal = Math.max(1, envRows[0]?.value ?? 1);
                    const pct = shareOf(row.value, current?.users);
                    const displayLabel =
                      envTab === "devices"
                        ? formatDeviceName(row.label, lang, text.unknown)
                        : row.label === "(not set)" || row.label === ""
                          ? text.unknown
                          : row.label;
                    return (
                      <li key={`${row.label}-${idx}`} className={styles.barRow}>
                        <div
                          className={styles.barFill}
                          style={{ width: `${(row.value / maxVal) * 100}%` }}
                          aria-hidden="true"
                        />
                        <div className={styles.barMain}>
                          <div className={styles.barTitleRow}>
                            {envTab === "devices" && <DeviceIcon device={row.label} />}
                            <span className={styles.barTitle}>{displayLabel}</span>
                          </div>
                        </div>
                        <div className={styles.barStats}>
                          <span className={styles.barPrimaryVal}>
                            {row.value.toLocaleString()}
                          </span>
                          <span className={styles.barSecondaryVal}>{pct}</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className={styles.emptyState}>{text.noData}</p>
              )
            ) : state.audience.status === "loading" ? (
              <p className={styles.emptyState}>{text.loading}</p>
            ) : null}
          </section>

          {audience?.limited && <p className={styles.notice}>{text.limited}</p>}
          <div className={styles.footerMeta}>
            <span>
              {text.zone} {history?.timeZone ?? text.unknownZone} · {text.fetched}{" "}
              {state.history.fetchedAt && state.today && history?.timeZone
                ? new Date(state.history.fetchedAt).toLocaleTimeString(lang === "zh" ? "zh-CN" : "en-US", {
                    timeZone: history.timeZone,
                  })
                : "—"}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
