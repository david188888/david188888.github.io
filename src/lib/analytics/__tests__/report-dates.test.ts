import { describe, expect, it } from "vitest";
import { calendarDates, propertyDate, reportPeriod } from "../report-dates";

describe("GA4 calendar ranges", () => {
  it("uses the reporting date across time zones and year boundaries", () => {
    const now = Date.parse("2026-12-31T23:30:00Z");
    expect(propertyDate(now, "Asia/Shanghai")).toBe("2027-01-01");
    expect(propertyDate(now, "America/Los_Angeles")).toBe("2026-12-31");
    expect(reportPeriod("month", "2027-01-01")).toEqual({
      current: { startDate: "2027-01-01", endDate: "2027-01-01" },
      previous: { startDate: "2026-12-01", endDate: "2026-12-01" },
    });
  });

  it("caps last month's comparison, including leap days", () => {
    expect(reportPeriod("month", "2024-03-31").previous.endDate).toBe("2024-02-29");
    expect(reportPeriod("month", "2026-03-31").previous.endDate).toBe("2026-02-28");
    expect(reportPeriod("month", "2026-03-04").previous.endDate).toBe("2026-02-04");
    expect(calendarDates("month", "2026-03-04", [])).toHaveLength(4);
  });

  it("allocates a calendar slot for missing dates while retaining UTC date labels", () => {
    expect(calendarDates(7, "2026-03-10", [{ date: "2026-03-09" }])).toEqual([
      "2026-03-04", "2026-03-05", "2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09", "2026-03-10",
    ]);
    expect(calendarDates(0, "2026-01-01", [])).toEqual(["2026-01-01"]);
  });

  it("does not assume the browser's time zone without GA4 metadata", () => {
    expect(propertyDate(0, "invalid-zone")).toBeNull();
    expect(propertyDate(0, null)).toBeNull();
    expect(calendarDates(7, null, [{ date: "2026-01-02" }])).toEqual(["2026-01-02"]);
    expect(calendarDates(7, null, [{ date: "2026-01-02" }, { date: "2026-01-05" }])).toEqual([
      "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-05",
    ]);
    expect(() => reportPeriod("month")).toThrow();
  });

  it("keeps the current and previous ranges adjacent across new year", () => {
    expect(reportPeriod(7, "2027-01-01")).toEqual({
      current: { startDate: "2026-12-26", endDate: "2027-01-01" },
      previous: { startDate: "2026-12-19", endDate: "2026-12-25" },
    });
    expect(reportPeriod(0, "2027-01-01").previous).toEqual({
      startDate: "2026-12-31", endDate: "2026-12-31",
    });
  });
});
