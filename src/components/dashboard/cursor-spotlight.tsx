"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * CursorSpotlight — بقعة ضوء ناعمة تتبع مؤشر الماوس.
 * - onPointerMove فقط للأجهزة الدقيقة (mouse) عبر media query.
 * - useSpring يجعل البقعة «تسبح» خلف المؤشر بدل أن تلتصق به.
 * - pointer-events: none حتى لا تعترض النقر.
 */
export function CursorSpotlight() {
  const rawX = useMotionValue(-500);
  const rawY = useMotionValue(-500);
  const x = useSpring(rawX, { stiffness: 90, damping: 22, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 90, damping: 22, mass: 0.6 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(pointer: fine)");
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener("change", update);

    const onMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
    };

    if (query.matches) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("pointermove", onMove);
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-10 hidden h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full md:block"
    >
      <div className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.09),rgba(59,130,246,0.05)_45%,transparent_72%)]" />
    </motion.div>
  );
}
