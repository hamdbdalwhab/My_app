"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

import { cn } from "@/lib/utils/cn";

const MotionLink = motion.create(Link);

/**
 * MagneticButton — الزر ينجذب نحو المؤشر بنعومة.
 * useSpring تمنع الملاحقة الحادة: الحركة مرنة وتعود لمركزها.
 * نستخدم Link الخاص بـ Next لتبقى الانتقالات فورية بدون إعادة تحميل.
 */
export function MagneticButton({
  href,
  children,
  className,
  strength = 10,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 220, damping: 18, mass: 0.4 });

  return (
    <MotionLink
      href={href}
      style={{ x, y }}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const offsetX =
          (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const offsetY =
          (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        rawX.set(offsetX * strength);
        rawY.set(offsetY * strength);
      }}
      onMouseLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={cn("magnetic-button inline-flex", className)}
    >
      {children}
    </MotionLink>
  );
}
