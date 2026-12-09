"use client";

import { useEffect, useState } from "react";

/**
 * LiveClock — ساعة حيّة بتوقيت المستخدم.
 * تُعرض بعد التركيب (mount) فقط لتجنّب اختلاف HTML بين الخادم والعميل.
 */
export function LiveClock({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("ar-SA-u-nu-latn", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });

    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 15_000);

    return () => window.clearInterval(timer);
  }, [timeZone]);

  return (
    <div className="hidden items-center gap-2 rounded-2xl border border-hairline bg-white/[0.03] px-3.5 py-2 lg:flex">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-70" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald" />
      </span>
      <span
        dir="ltr"
        className="font-numeric text-sm font-medium tabular-nums text-ink"
      >
        {time ?? "--:--"}
      </span>
    </div>
  );
}
