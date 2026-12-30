import type { Locale } from "@/i18n/locales";
import { moveDate } from "@/lib/analytics/report-dates";

export function formatDuration(seconds: number | null, locale: Locale): string {
  if (seconds == null) return "—";
  const en = locale === "en";
  if (seconds > 0 && seconds < 1) return en ? "<1s" : "<1秒";
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const rest = total % 60;
  return [
    hours && `${hours}${en ? "h" : "小时"}`,
    minutes && `${minutes}${en ? "m" : "分"}`,
    (rest || !total) && `${rest}${en ? "s" : "秒"}`,
  ].filter(Boolean).join(en ? " " : "");
}

export function shortDate(date: string, locale: Locale) {
  return new Date(date + "T00:00:00Z").toLocaleDateString(locale === "en" ? "en-US" : "zh-CN", {
    month: "short", day: "numeric", timeZone: "UTC",
  });
}

export function dayName(date: string, today: string | null, locale: Locale) {
  const en = locale === "en";
  if (date === today) return en ? "Today" : "今天";
  if (today && date === moveDate(today, -1)) return en ? "Yesterday" : "昨天";
  return new Date(date + "T00:00:00Z").toLocaleDateString(en ? "en-US" : "zh-CN", {
    weekday: "short", timeZone: "UTC",
  });
}

export function formatDeviceName(raw: string, locale: "zh" | "en", unknownLabel: string): string {
  const val = raw.trim();
  if (!val || val === "(not set)") return unknownLabel;
  if (locale === "en") return val;
  const map: Record<string, string> = {
    desktop: "桌面端",
    mobile: "手机",
    tablet: "平板",
    "smart TV": "智能电视",
  };
  return map[val] ?? val;
}
