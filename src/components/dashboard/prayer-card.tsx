"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  MoonStar,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { CardKicker, GlassCard } from "./glass-card";

type PrayerKey = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
type Location = { city: string; country: string };
type Timings = Partial<Record<PrayerKey, string>>;

const PRAYERS = [
  { key: "Fajr", label: "الفجر", icon: Sunrise },
  { key: "Dhuhr", label: "الظهر", icon: Sun },
  { key: "Asr", label: "العصر", icon: Sun },
  { key: "Maghrib", label: "المغرب", icon: Sunset },
  { key: "Isha", label: "العشاء", icon: MoonStar },
] as const;

const LOCATION_KEY = "hlo.prayer-location";
const TICKS_KEY = "hlo.prayer-ticks";
/** طريقة أم القرى — الأنسب للمستخدم العربي افتراضيًا. */
const CALC_METHOD = "4";

function readLocation(): Location | null {
  try {
    const raw = window.localStorage.getItem(LOCATION_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as Location).city === "string" &&
      (parsed as Location).city.length > 0
    ) {
      return {
        city: (parsed as Location).city,
        country: (parsed as Location).country || "السعودية",
      };
    }
  } catch {
    // تجاهل تخزينًا تالفًا
  }
  return null;
}

function todayKey(): string {
  const date = new Date();
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function readTicks(): string[] {
  try {
    const raw = window.localStorage.getItem(TICKS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      (parsed as { date?: string }).date === todayKey() &&
      Array.isArray((parsed as { done?: unknown }).done)
    ) {
      return (parsed as { done: unknown[] }).done.filter(
        (key): key is string => typeof key === "string",
      );
    }
  } catch {
    // تجاهل
  }
  return [];
}

function writeTicks(done: string[]): void {
  try {
    window.localStorage.setItem(
      TICKS_KEY,
      JSON.stringify({ date: todayKey(), done }),
    );
  } catch {
    // قد يكون التخزين معطّلًا — الحالة تبقى في الجلسة
  }
}

/** Aladhan يعيد «05:12 (AST)» — نأخذ الساعة والدقيقة فقط. */
function normalizeTime(value: string | undefined): string | null {
  const match =
    typeof value === "string" ? value.match(/^(\d{2}:\d{2})/) : null;
  return match?.[1] ?? null;
}

function formatClock(value: string): string {
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * PrayerCard — أوقات صلاة حقيقية من Aladhan (بلا مفتاح).
 * - تحدد مدينتك مرة واحدة، فتُحفظ في متصفحك.
 * - الصلاة القادمة تُبرز بحدود ذهبية، ومعها الوقت المتبقي.
 * - التعليم اليدوي يُحفظ لليوم فقط ثم يُصفَّر تلقائيًا.
 */
export function PrayerCard({ className }: { className?: string }) {
  const [location, setLocation] = useState<Location | null>(null);
  const [timings, setTimings] = useState<Timings | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [hydrated, setHydrated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Location>({ city: "", country: "السعودية" });
  const [done, setDone] = useState<string[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = readLocation();
      setLocation(saved);
      if (saved) {
        setForm(saved);
      }
      setStatus(saved ? "loading" : "ready");
      setDone(readTicks());
      setNow(Date.now());
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!location) {
      return;
    }

    let active = true;
    const params = new URLSearchParams({
      city: location.city,
      country: location.country,
      method: CALC_METHOD,
    });

    fetch(`https://api.aladhan.com/v1/timingsByCity?${params.toString()}`)
      .then((response) => response.json())
      .then(
        (json: {
          code?: number;
          data?: { timings?: Record<string, string> };
        }) => {
          if (!active) {
            return;
          }
          const source = json.data?.timings;
          if (json.code !== 200 || !source) {
            setStatus("error");
            return;
          }
          const next: Timings = {};
          for (const prayer of PRAYERS) {
            const value = normalizeTime(source[prayer.key]);
            if (value) {
              next[prayer.key] = value;
            }
          }
          if (Object.keys(next).length === 0) {
            setStatus("error");
            return;
          }
          setTimings(next);
          setStatus("ready");
        },
      )
      .catch(() => {
        if (active) {
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [location, attempt]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const schedule = useMemo(() => {
    if (!timings) {
      return [];
    }

    const base = new Date();
    return PRAYERS.flatMap((prayer) => {
      const value = timings[prayer.key];
      if (!value) {
        return [];
      }
      const [hours = 0, minutes = 0] = value.split(":").map(Number);
      const date = new Date(base);
      date.setHours(hours, minutes, 0, 0);
      return [{ ...prayer, time: value, date }];
    });
  }, [timings]);

  const next = useMemo(() => {
    if (!now || schedule.length === 0) {
      return null;
    }
    return schedule.find((prayer) => prayer.date.getTime() > now) ?? null;
  }, [now, schedule]);

  const count = PRAYERS.filter((prayer) => done.includes(prayer.key)).length;

  function toggle(key: string) {
    const nextDone = done.includes(key)
      ? done.filter((item) => item !== key)
      : [...done, key];
    setDone(nextDone);
    writeTicks(nextDone);
  }

  function submitLocation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const city = form.city.trim();
    if (city.length < 2) {
      return;
    }
    const nextLocation = {
      city,
      country: form.country.trim() || "السعودية",
    };

    try {
      window.localStorage.setItem(LOCATION_KEY, JSON.stringify(nextLocation));
    } catch {
      // التخزين اختياري
    }

    setLocation(nextLocation);
    setForm(nextLocation);
    setEditing(false);
    setTimings(null);
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  const showForm = hydrated && (!location || editing);

  return (
    <GlassCard glow="gold" className={cn("justify-between gap-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <CardKicker icon={MoonStar} tone="gold">
          العبادة والروح
        </CardKicker>
        <div className="flex items-center gap-2">
          <span className="font-numeric text-[11px] text-gold/80">
            {count}/5
          </span>
          {location && !editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 text-[10.5px] text-ink-faint transition-colors hover:text-ink-muted"
            >
              <MapPin className="h-3 w-3" />
              {location.city}
            </button>
          ) : null}
        </div>
      </div>

      {!hydrated || (location && status === "loading" && !editing) ? (
        <div className="grid grid-cols-5 gap-1.5">
          {PRAYERS.map((prayer) => (
            <div key={prayer.key} className="flex flex-col items-center gap-2">
              <span className="h-9 w-9 animate-pulse rounded-full border border-white/10 bg-white/[0.04]" />
              <span className="h-2.5 w-8 animate-pulse rounded-full bg-white/[0.06]" />
            </div>
          ))}
        </div>
      ) : showForm ? (
        <form onSubmit={submitLocation} className="space-y-2">
          <p className="text-[11.5px] leading-5 text-ink-faint">
            حدد مدينتك لعرض أوقات الصلاة الحقيقية، ثم علّم كل صلاة تُؤديها.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.city}
              onChange={(event) =>
                setForm((state) => ({ ...state, city: event.target.value }))
              }
              placeholder="المدينة"
              aria-label="المدينة"
              className="h-9 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12.5px] text-ink outline-none placeholder:text-ink-faint focus:border-gold/50"
            />
            <input
              type="text"
              value={form.country}
              onChange={(event) =>
                setForm((state) => ({ ...state, country: event.target.value }))
              }
              placeholder="الدولة"
              aria-label="الدولة"
              className="h-9 w-24 shrink-0 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12.5px] text-ink outline-none placeholder:text-ink-faint focus:border-gold/50"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-8 flex-1 rounded-xl border border-gold/40 bg-gold/[0.12] text-[12px] font-semibold text-gold transition-colors hover:bg-gold/[0.18]"
            >
              اعرض الأوقات
            </button>
            {location ? (
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setStatus("ready");
                }}
                className="h-8 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12px] font-medium text-ink-muted transition-colors hover:text-ink"
              >
                إلغاء
              </button>
            ) : null}
          </div>
        </form>
      ) : status === "error" ? (
        <div className="space-y-2">
          <p className="text-[12px] leading-5 text-ink-muted">
            تعذر جلب أوقات الصلاة. تحقق من اسم المدينة، أو حاول مرة أخرى.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setAttempt((value) => value + 1);
            }}
            className="flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[12px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            حاول مرة أخرى
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-1.5">
          {PRAYERS.map((prayer) => {
            const active = done.includes(prayer.key);
            const isNext = next?.key === prayer.key;
            const time = timings?.[prayer.key];
            const Icon = prayer.icon;

            return (
              <button
                key={prayer.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(prayer.key)}
                className="group flex flex-col items-center gap-1.5"
              >
                <span
                  className={cn(
                    "relative grid h-9 w-9 place-items-center rounded-full border transition-all duration-500 ease-spring",
                    active
                      ? "border-gold/70 bg-gold/20 text-gold shadow-[0_0_20px_-4px_rgba(245,158,11,0.7)]"
                      : isNext
                        ? "border-gold/40 bg-white/[0.03] text-gold/80"
                        : "border-white/12 bg-white/[0.03] text-ink-faint group-hover:border-gold/40 group-hover:text-gold/80",
                  )}
                >
                  {active ? (
                    <motion.span
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute inset-0 rounded-full bg-gold/10"
                    />
                  ) : null}
                  <Icon className="relative h-3.5 w-3.5" strokeWidth={1.9} />
                </span>
                <span
                  className={cn(
                    "text-[11px] transition-colors duration-300",
                    active ? "text-gold" : "text-ink-faint",
                  )}
                >
                  {prayer.label}
                </span>
                <span className="font-numeric text-[10.5px] leading-3 text-ink-muted/80">
                  {time ? formatClock(time) : "—"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-2">
        <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            animate={{ width: `${(count / PRAYERS.length) * 100}%` }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
            className="h-full rounded-full bg-gradient-to-l from-gold/70 to-gold shadow-[0_0_10px_rgba(245,158,11,0.7)]"
          />
        </div>
        <p className="text-[11.5px] leading-5 text-ink-faint">
          {count === PRAYERS.length
            ? "أتممت صلواتك اليوم — أثرٌ يهدأ به القلب."
            : next && now
              ? `الصلاة القادمة: ${next.label} ${formatClock(next.time)} · بعد ${Math.max(
                  1,
                  Math.round((next.date.getTime() - now) / 60_000),
                )} دقيقة.`
              : "خمس لحظات تعيد ترتيب اليوم من الداخل."}
        </p>
      </div>
    </GlassCard>
  );
}
