"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Layers, Sparkles, Wand2 } from "lucide-react";

import { togglePackAction } from "@/lib/actions/packs";
import {
  MASTER_SPACES,
  PACK_BY_KEY,
  PACKS,
  type LifePack,
  type SpaceKey,
} from "@/lib/catalog/spaces";
import { cn } from "@/lib/utils/cn";
import { PackCard } from "./pack-card";
import { PackPicker } from "./pack-picker";
import { SPACE_ICONS } from "./pack-icons";

type SpaceFilter = SpaceKey | "all";

type Toast = { id: number; text: string; tone: "success" | "warn" };

/**
 * PacksHub — «مركز الحزم الجاهزة».
 *
 * - التفعيل يُحفظ في حسابك (قاعدة البيانات)، فيظهر في لوحة التحكم وعلى كل جهاز.
 * - التحديث فوري (optimistic) ثم يُصحَّح من نتيجة الخادم عند الفشل.
 * - المرشد يسأل ثلاثة أسئلة ويقترح ثلاث حزم، لتقليل الحيرة عند البداية.
 */
export function PacksHub({ initialAdopted }: { initialAdopted: string[] }) {
  const [space, setSpace] = useState<SpaceFilter>("all");
  const [adopted, setAdopted] = useState<string[]>(initialAdopted);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const toastId = useRef(0);

  const showToast = useCallback((text: string, tone: Toast["tone"]) => {
    toastId.current += 1;
    setToast({ id: toastId.current, text, tone });
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const togglePack = useCallback(
    async (pack: LifePack) => {
      if (pendingKey) {
        return;
      }

      const isAdopted = adopted.includes(pack.key);
      setPendingKey(pack.key);
      setAdopted((state) =>
        isAdopted
          ? state.filter((key) => key !== pack.key)
          : [...state, pack.key],
      );

      const result = await togglePackAction(pack.key);
      setPendingKey(null);

      if (!result.ok) {
        setAdopted((state) =>
          isAdopted
            ? [...state, pack.key]
            : state.filter((key) => key !== pack.key),
        );
        showToast(result.message ?? "تعذر حفظ التغيير.", "warn");
        return;
      }

      setAdopted((state) =>
        result.adopted
          ? state.includes(pack.key)
            ? state
            : [...state, pack.key]
          : state.filter((key) => key !== pack.key),
      );

      showToast(
        result.adopted
          ? `تم تجهيز «${pack.name}» — ${pack.items.length} خطوات بانتظارك.`
          : `أزلنا «${pack.name}» من مساحتك.`,
        "success",
      );
    },
    [adopted, pendingKey, showToast],
  );

  const spaceCounts = useMemo(() => {
    const counts = new Map<SpaceFilter, number>();
    counts.set("all", PACKS.length);
    for (const masterSpace of MASTER_SPACES) {
      counts.set(
        masterSpace.key,
        PACKS.filter((pack) => pack.spaceKey === masterSpace.key).length,
      );
    }
    return counts;
  }, []);

  const visiblePacks = useMemo(
    () =>
      space === "all" ? PACKS : PACKS.filter((pack) => pack.spaceKey === space),
    [space],
  );

  const totalSteps = useMemo(
    () => PACKS.reduce((sum, pack) => sum + pack.items.length, 0),
    [],
  );

  const adoptedCount = useMemo(
    () => adopted.filter((key) => PACK_BY_KEY.has(key)).length,
    [adopted],
  );

  return (
    <div className="space-y-6">
      {/* ---------- شريط الأرقام: يوضح حجم النظام قبل أي التفاصيل ---------- */}
      <div className="glass-surface relative overflow-hidden rounded-[22px] px-4 py-3.5 sm:px-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-[radial-gradient(closest-side,rgba(16,185,129,0.18),transparent)]"
        />
        <dl className="relative flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px]">
          <div className="flex items-center gap-2">
            <dt className="text-ink-faint">مساحات جاهزة</dt>
            <dd className="font-numeric text-sm font-semibold text-emerald">
              {MASTER_SPACES.length}
            </dd>
          </div>
          <span className="h-3.5 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <dt className="text-ink-faint">حزم</dt>
            <dd className="font-numeric text-sm font-semibold text-gold">
              {PACKS.length}
            </dd>
          </div>
          <span className="h-3.5 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <dt className="text-ink-faint">خطوات مكتوبة مسبقًا</dt>
            <dd className="font-numeric text-sm font-semibold text-sky">
              {totalSteps}
            </dd>
          </div>
          {adoptedCount > 0 ? (
            <span className="ms-auto flex items-center gap-1.5 rounded-full border border-emerald/25 bg-emerald/[0.1] px-2.5 py-1 text-[11px] font-medium text-emerald">
              <Check className="h-3 w-3" />
              {adoptedCount} {adoptedCount === 1 ? "حزمة مفعّلة" : "حزم مفعّلة"}
            </span>
          ) : null}
        </dl>
      </div>

      {/* ---------- مصفاة المساحات + المرشد ---------- */}
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 no-scrollbar">
          <SpaceTab
            active={space === "all"}
            label="كل المساحات"
            count={spaceCounts.get("all") ?? 0}
            onClick={() => setSpace("all")}
            icon={<Layers className="h-3.5 w-3.5" />}
          />
          {MASTER_SPACES.map((masterSpace) => {
            const Icon = SPACE_ICONS[masterSpace.icon];
            return (
              <SpaceTab
                key={masterSpace.key}
                active={space === masterSpace.key}
                label={masterSpace.name}
                count={spaceCounts.get(masterSpace.key) ?? 0}
                hint={masterSpace.subtitle}
                onClick={() => setSpace(masterSpace.key)}
                icon={<Icon className="h-3.5 w-3.5" strokeWidth={1.8} />}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="flex h-[46px] shrink-0 items-center gap-1.5 rounded-2xl border border-emerald/30 bg-emerald/[0.1] px-3 text-[12px] font-semibold text-emerald transition-colors hover:bg-emerald/[0.16]"
        >
          <Wand2 className="h-4 w-4" strokeWidth={1.9} />
          <span className="hidden sm:inline">اختر لي حزمة</span>
          <span className="sm:hidden">مرشد</span>
        </button>
      </div>

      {/* ---------- شبكة الحزم ---------- */}
      <motion.div
        key={space}
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {visiblePacks.map((pack) => (
          <PackCard
            key={pack.key}
            pack={pack}
            adopted={adopted.includes(pack.key)}
            onToggle={togglePack}
          />
        ))}
      </motion.div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[11.5px] leading-6 text-ink-faint">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
        <p>
          التفعيل يُحفظ في حسابك، وتظهر الحزمة في لوحتك مباشرة مع خطوتها الأولى.
          التفاعل الكامل داخل المساحة — تتبّع العادات والأدوات — هو المرحلة
          القادمة.
        </p>
      </div>

      <AnimatePresence>
        {pickerOpen ? (
          <PackPicker
            adopted={adopted}
            pendingKey={pendingKey}
            onAdopt={togglePack}
            onClose={() => setPickerOpen(false)}
          />
        ) : null}
      </AnimatePresence>

      {/* ---------- إشعار التفعيل ---------- */}
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="status"
            className="glass-panel fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 lg:bottom-6 lg:left-6 lg:right-auto"
          >
            <span
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-xl",
                toast.tone === "success"
                  ? "bg-emerald/[0.14] text-emerald"
                  : "bg-gold/[0.14] text-gold",
              )}
            >
              <Check className="h-4 w-4" strokeWidth={2.4} />
            </span>
            <p className="text-[12.5px] leading-5 text-ink">{toast.text}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SpaceTab({
  active,
  label,
  hint,
  count,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  hint?: string;
  count: number;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-[12.5px] font-medium transition-colors duration-300",
        active
          ? "border-white/12 text-ink"
          : "border-white/[0.06] bg-white/[0.02] text-ink-muted hover:border-white/12 hover:text-ink",
      )}
    >
      {active ? (
        <motion.span
          layoutId="space-tab-active"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="absolute inset-0 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.12] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
        />
      ) : null}
      <span
        className={cn("relative", active ? "text-emerald" : "text-ink-faint")}
      >
        {icon}
      </span>
      <span className="relative flex flex-col items-start leading-4">
        <span>{label}</span>
        {hint ? (
          <span className="text-[10px] text-ink-faint">{hint}</span>
        ) : null}
      </span>
      <span
        className={cn(
          "relative rounded-full px-1.5 py-0.5 font-numeric text-[10.5px]",
          active
            ? "bg-emerald/[0.16] text-emerald"
            : "bg-white/[0.05] text-ink-faint",
        )}
      >
        {count}
      </span>
    </button>
  );
}
