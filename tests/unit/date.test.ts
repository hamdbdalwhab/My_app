import { describe, expect, it } from "vitest";

import {
  endOfDayInTimeZone,
  formatDate,
  formatDateKey,
  formatDueDate,
  formatFullDate,
  formatHijriDate,
  formatNumber,
  formatRelativeDate,
  getTimeZoneOffsetMs,
  isOverdue,
  startOfDayInTimeZone,
} from "@/lib/utils/date";

const RIYADH = "Asia/Riyadh";
const NOW = new Date("2026-12-08T15:30:00.000Z");

describe("timezone-aware dates", () => {
  it("computes the UTC offset for a timezone", () => {
    expect(getTimeZoneOffsetMs(NOW, RIYADH)).toBe(3 * 60 * 60 * 1000);
  });

  it("computes the start and end of the local day", () => {
    expect(startOfDayInTimeZone(NOW, RIYADH).toISOString()).toBe(
      "2026-12-07T21:00:00.000Z",
    );
    expect(endOfDayInTimeZone(NOW, RIYADH).toISOString()).toBe(
      "2026-12-08T21:00:00.000Z",
    );
  });

  it("formats date keys in the requested timezone", () => {
    expect(formatDateKey(NOW, RIYADH)).toBe("2026-12-08");
  });

  it("formats Gregorian, Hijri, and full dates", () => {
    expect(formatDate(NOW, RIYADH)).toContain("ديسمبر");
    expect(formatHijriDate(NOW, RIYADH)).toBeTruthy();
    expect(formatFullDate(NOW, RIYADH)).toContain("الثلاثاء");
  });

  it("formats relative due dates", () => {
    expect(
      formatDueDate(new Date("2026-12-08T12:00:00.000Z"), NOW, RIYADH),
    ).toBe("اليوم");
    expect(
      formatDueDate(new Date("2026-12-09T12:00:00.000Z"), NOW, RIYADH),
    ).toBe("غدًا");
    expect(
      formatDueDate(new Date("2026-12-07T12:00:00.000Z"), NOW, RIYADH),
    ).toBe("أمس");
    expect(formatDueDate(null, NOW, RIYADH)).toBe("بلا موعد");
  });

  it("formats relative timeline dates", () => {
    expect(formatRelativeDate(NOW, NOW, RIYADH)).toContain("اليوم");
  });

  it("detects overdue dates", () => {
    expect(isOverdue(new Date("2026-12-07T12:00:00.000Z"), NOW, RIYADH)).toBe(
      true,
    );
    expect(isOverdue(new Date("2026-12-08T12:00:00.000Z"), NOW, RIYADH)).toBe(
      false,
    );
    expect(isOverdue(null, NOW, RIYADH)).toBe(false);
  });

  it("formats numbers with Latin digits", () => {
    expect(formatNumber(1234)).toMatch(/1[.,]234/);
  });
});
