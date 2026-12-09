const ARABIC_LOCALE = "ar-SA-u-ca-gregory-nu-latn";
const HIJRI_LOCALE = "ar-SA-u-ca-islamic-umalqura-nu-latn";

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("ar-SA-u-nu-latn").format(value);
}

export function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);
  const values: Record<string, string> = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  const asUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  const timestamp = Math.floor(date.getTime() / 1000) * 1000;
  return asUtc - timestamp;
}

export function startOfDayInTimeZone(date: Date, timeZone: string): Date {
  const offset = getTimeZoneOffsetMs(date, timeZone);
  const local = new Date(date.getTime() + offset);
  const localStart = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
  );

  return new Date(localStart - offset);
}

export function endOfDayInTimeZone(date: Date, timeZone: string): Date {
  return new Date(
    startOfDayInTimeZone(date, timeZone).getTime() + 24 * 60 * 60 * 1000,
  );
}

/** بداية الأسبوع (الاثنين) بتوقيت المستخدم — تُستخدم في المراجعة الأسبوعية. */
export function startOfWeekInTimeZone(date: Date, timeZone: string): Date {
  const offset = getTimeZoneOffsetMs(date, timeZone);
  const local = new Date(date.getTime() + offset);
  const day = local.getUTCDay();
  const mondayOffset = (day + 6) % 7;
  const localStart = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate() - mondayOffset,
  );

  return new Date(localStart - offset);
}

export function formatDateKey(date: Date, timeZone: string): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(date);
  const values: Record<string, string> = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return `${values.year}-${values.month}-${values.day}`;
}

export function isSameDayInTimeZone(
  first: Date,
  second: Date,
  timeZone: string,
): boolean {
  return formatDateKey(first, timeZone) === formatDateKey(second, timeZone);
}

export function formatDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(ARABIC_LOCALE, {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(ARABIC_LOCALE, {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(ARABIC_LOCALE, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatFullDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(ARABIC_LOCALE, {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatHijriDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(HIJRI_LOCALE, {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDueDate(
  date: Date | null,
  now: Date,
  timeZone: string,
): string {
  if (!date) {
    return "بلا موعد";
  }

  const todayKey = formatDateKey(now, timeZone);
  const dueKey = formatDateKey(date, timeZone);

  if (dueKey === todayKey) {
    return "اليوم";
  }

  const tomorrowKey = formatDateKey(
    new Date(startOfDayInTimeZone(now, timeZone).getTime() + 86_400_000),
    timeZone,
  );

  if (dueKey === tomorrowKey) {
    return "غدًا";
  }

  const yesterdayKey = formatDateKey(
    new Date(startOfDayInTimeZone(now, timeZone).getTime() - 86_400_000),
    timeZone,
  );

  if (dueKey === yesterdayKey) {
    return "أمس";
  }

  return formatDate(date, timeZone);
}

export function formatRelativeDate(
  date: Date,
  now: Date,
  timeZone: string,
): string {
  const todayKey = formatDateKey(now, timeZone);
  const dateKey = formatDateKey(date, timeZone);

  if (dateKey === todayKey) {
    return `اليوم، ${formatTime(date, timeZone)}`;
  }

  const yesterdayKey = formatDateKey(
    new Date(startOfDayInTimeZone(now, timeZone).getTime() - 86_400_000),
    timeZone,
  );

  if (dateKey === yesterdayKey) {
    return `أمس، ${formatTime(date, timeZone)}`;
  }

  return formatDateTime(date, timeZone);
}

export function isOverdue(
  date: Date | null,
  now: Date,
  timeZone: string,
): boolean {
  if (!date) {
    return false;
  }

  return formatDateKey(date, timeZone) < formatDateKey(now, timeZone);
}

export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}
