import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";

export default function AppNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
        <Search className="h-6 w-6" />
      </span>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        غير موجود
      </p>
      <h1 className="mt-3 font-display text-4xl">لم نجد ما تبحث عنه.</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted">
        ربما حُذف العنصر أو تغيّر رابطه. يمكنك العودة إلى مساحتك والمتابعة من حيث
        توقفت.
      </p>
      <Link
        href="/app"
        className={buttonStyles({ size: "md", className: "mt-6" })}
      >
        العودة إلى مساحتي
        <ArrowLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}
