import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div
        className="pointer-events-none absolute inset-0 pattern-arabesque opacity-35"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg text-center">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Compass className="h-6 w-6" />
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          الصفحة غير موجودة
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight">
          يبدو أنك خرجت عن المسار.
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          الصفحة التي تبحث عنها غير متاحة، أو ربما تغيّر مسارها. لا بأس، يمكنك
          العودة إلى مساحتك.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/app" className={buttonStyles({ size: "md" })}>
            العودة إلى مساحتي
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            الصفحة الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
