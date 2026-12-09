"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";

export default function AppError({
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
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger">
        <AlertCircle className="h-6 w-6" />
      </span>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        تعثّر شيء ما
      </p>
      <h1 className="mt-3 font-display text-4xl">لم تكتمل العملية.</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted">
        بياناتك محفوظة. جرّب مرة أخرى، وإن استمرت المشكلة فعد إلى الصفحة
        الرئيسية.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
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
          الرئيسية
        </Link>
      </div>
    </div>
  );
}
