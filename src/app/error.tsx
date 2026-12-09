"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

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
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger">
          <AlertCircle className="h-6 w-6" />
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          حدث خطأ غير متوقع
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight">
          تعثّر شيء ما.
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          لم تكتمل العملية. لا تقلق، بياناتك محفوظة. جرّب مرة أخرى، وإن تكرر
          الخطأ فعد إلى المساحة الرئيسية.
        </p>
        {error.digest ? (
          <p className="mt-3 text-[10px] text-muted/60" dir="ltr">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className={buttonStyles({ size: "md" })}
          >
            <RotateCcw className="h-4 w-4" />
            حاول مرة أخرى
          </button>
          <Link
            href="/app"
            className={buttonStyles({ variant: "secondary", size: "md" })}
          >
            العودة إلى مساحتي
          </Link>
        </div>
      </div>
    </div>
  );
}
