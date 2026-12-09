import { formatDateKey, startOfWeekInTimeZone } from "./date";

export type PeriodFrequency = "daily" | "weekly" | "monthly";

export type PeriodRange = {
  startKey: string;
  endKey: string;
  label: string;
  shortLabel: string;
};

function addDaysToDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year!, month! - 1, day! + days));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

export function getPeriodRange(
  frequency: PeriodFrequency,
  now: Date,
  timeZone: string,
): PeriodRange {
  if (frequency === "weekly") {
    const startKey = formatDateKey(
      startOfWeekInTimeZone(now, timeZone),
      timeZone,
    );

    return {
      startKey,
      endKey: addDaysToDateKey(startKey, 6),
      label: "هذا الأسبوع",
      shortLabel: "أسبوعي",
    };
  }

  if (frequency === "monthly") {
    const monthKey = formatDateKey(now, timeZone).slice(0, 7);
    const [year, month] = monthKey.split("-").map(Number);
    const lastDay = new Date(Date.UTC(year!, month!, 0)).getUTCDate();

    return {
      startKey: `${monthKey}-01`,
      endKey: `${monthKey}-${String(lastDay).padStart(2, "0")}`,
      label: "هذا الشهر",
      shortLabel: "شهري",
    };
  }

  const todayKey = formatDateKey(now, timeZone);

  return {
    startKey: todayKey,
    endKey: todayKey,
    label: "اليوم",
    shortLabel: "يومي",
  };
}

/** نطاق واحد يغطي كل الدورات الثلاث — لقراءة سجلات القسم في استعلام واحد. */
export function getCombinedPeriodRange(
  now: Date,
  timeZone: string,
): { startKey: string; endKey: string } {
  const daily = getPeriodRange("daily", now, timeZone);
  const weekly = getPeriodRange("weekly", now, timeZone);
  const monthly = getPeriodRange("monthly", now, timeZone);
  const startKey = [
    daily.startKey,
    weekly.startKey,
    monthly.startKey,
  ].sort()[0]!;
  const endKey = [daily.endKey, weekly.endKey, monthly.endKey].sort().at(-1)!;

  return { startKey, endKey };
}

export function isKeyInPeriod(
  dateKey: string,
  period: Pick<PeriodRange, "startKey" | "endKey">,
): boolean {
  return dateKey >= period.startKey && dateKey <= period.endKey;
}
