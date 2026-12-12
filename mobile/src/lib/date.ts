import type { DateKey } from "@/types/life";

export const ARABIC_WEEKDAYS = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
] as const;

export const ARABIC_WEEKDAY_INITIALS = [
  "ح",
  "ن",
  "ث",
  "ر",
  "خ",
  "ج",
  "س",
] as const;

export const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: DateKey): Date {
  const [yearPart, monthPart, dayPart] = key.split("-");
  const year = Number(yearPart ?? 0);
  const month = Number(monthPart ?? 1);
  const day = Number(dayPart ?? 1);

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day)
  ) {
    return new Date();
  }

  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function startOfDay(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    12,
    0,
    0,
    0,
  );
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  return addDays(day, -day.getDay());
}

export function getLastNDays(endDate: Date, count: number): Date[] {
  const end = startOfDay(endDate);
  return Array.from({ length: count }, (_, index) =>
    addDays(end, index - (count - 1)),
  );
}

export function getWeekDates(reference = new Date()): Date[] {
  const start = startOfWeek(reference);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function formatArabicDate(date: Date): string {
  const weekday = ARABIC_WEEKDAYS[date.getDay()] ?? "";
  const month = ARABIC_MONTHS[date.getMonth()] ?? "";
  return `${weekday}، ${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function formatArabicShortDate(date: Date): string {
  const month = ARABIC_MONTHS[date.getMonth()] ?? "";
  return `${date.getDate()} ${month}`;
}

export function formatArabicMonthRange(start: Date, end: Date): string {
  const startMonth = ARABIC_MONTHS[start.getMonth()] ?? "";
  const endMonth = ARABIC_MONTHS[end.getMonth()] ?? "";
  return startMonth === endMonth
    ? `${startMonth} ${start.getFullYear()}`
    : `${startMonth} — ${endMonth}`;
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "صباح النور";
  if (hour < 17) return "طاب نهارك";
  if (hour < 21) return "مساء النور";
  return "طاب مساؤك";
}

export function isToday(date: Date): boolean {
  return toDateKey(date) === toDateKey(new Date());
}
