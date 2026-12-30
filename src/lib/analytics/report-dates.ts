export type ReportDays = 0 | 7 | 30 | 90 | "month";
export interface DateRange {
  startDate: string;
  endDate: string;
}
export interface ReportPeriod {
  current: DateRange;
  previous: DateRange;
}

// Calendar labels belong to the property, even when the viewer is travelling.
export function propertyDate(now: number, timeZone: string | null): string | null {
  if (!timeZone) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(now);
    const date = ["year", "month", "day"].map(
      (field) => parts.find((part) => part.type === field)?.value,
    ).join("-");
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
  } catch {
    return null;
  }
}

export function moveDate(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function reportPeriod(days: ReportDays, today: string | null = null): ReportPeriod {
  if (days === "month") {
    if (!today) throw new Error("Month to date requires a GA4 reporting date");
    const first = today.slice(0, 8) + "01";
    const lastOfPrevious = moveDate(first, -1);
    const previousFirst = lastOfPrevious.slice(0, 8) + "01";
    const lastDay = Math.min(Number(today.slice(-2)), Number(lastOfPrevious.slice(-2)));
    return {
      current: { startDate: first, endDate: today },
      previous: { startDate: previousFirst, endDate: moveDate(previousFirst, lastDay - 1) },
    };
  }
  // Pin follow-up queries to the calendar shown on screen. A standard
  // "6daysAgo..today" scope would drift if the page stayed open overnight.
  if (today) {
    const length = days || 1;
    return {
      current: { startDate: moveDate(today, 1 - length), endDate: today },
      previous: { startDate: moveDate(today, 1 - 2 * length), endDate: moveDate(today, -length) },
    };
  }
  if (days === 0) {
    return {
      current: { startDate: "today", endDate: "today" },
      previous: { startDate: "yesterday", endDate: "yesterday" },
    };
  }
  return {
    current: { startDate: `${days - 1}daysAgo`, endDate: "today" },
    previous: { startDate: `${2 * days - 1}daysAgo`, endDate: `${days}daysAgo` },
  };
}

// Missing dates have no metrics. Never infer zero from an omitted/withheld row.
export function calendarDates(
  days: ReportDays,
  today: string | null,
  points: { date: string }[],
): string[] {
  if (!today) {
    if (!points.length) return [];
    const start = points[0].date;
    const end = points[points.length - 1].date;
    const span = (Date.parse(end) - Date.parse(start)) / 86_400_000;
    if (!Number.isInteger(span) || span < 0 || span >= 90) return [];
    return Array.from({ length: span + 1 }, (_, index) => moveDate(start, index));
  }
  const length = days === "month" ? Number(today.slice(-2)) : days || 1;
  return Array.from({ length }, (_, index) => moveDate(today, index + 1 - length));
}
