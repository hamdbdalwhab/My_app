"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";

import { FieldError } from "@/components/ui/field";
import { loginAction } from "@/lib/actions/auth";
import { initialActionState } from "@/lib/actions/state";

/**
 * LoginForm — نموذج الدخول الداكن.
 * - الحقول شفافة بحدود white/10؛ عند التركيز تتوهج الحدود زمرديًا
 *   مع حلقة ضوء خارجية ناعمة (transition 500ms).
 * - الزر متدرج ويمرّ عليه انعكاس ضوئي (shimmer) بلا نهاية.
 * - أسماء الحقول (#email, #password) واسم الزر محفوظة كما هي.
 */
export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialActionState);

  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-danger/[0.08] px-3.5 py-3 text-[12px] leading-5 text-danger backdrop-blur-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.9} />
          <span>{state.message}</span>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-[12px] font-medium text-ink-muted"
        >
          البريد الإلكتروني
        </label>
        <div className="group relative">
          <Mail
            className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-ink-faint transition-colors duration-500 group-focus-within:text-emerald"
            strokeWidth={1.8}
          />
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            placeholder="name@example.com"
            required
            maxLength={254}
            aria-invalid={Boolean(state.errors?.email)}
            aria-describedby={state.errors?.email ? "email-error" : undefined}
            className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 ps-11 text-left text-sm text-ink outline-none transition-all duration-500 ease-cinematic placeholder:text-ink-faint/60 hover:border-white/20 focus:border-emerald/60 focus:bg-white/[0.05] focus:shadow-[0_0_0_4px_rgba(16,185,129,0.1),0_0_28px_-10px_rgba(16,185,129,0.9)] aria-invalid:border-danger/50"
          />
        </div>
        <FieldError id="email-error" messages={state.errors?.email} />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-[12px] font-medium text-ink-muted"
        >
          كلمة المرور
        </label>
        <div className="group relative">
          <Lock
            className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-ink-faint transition-colors duration-500 group-focus-within:text-emerald"
            strokeWidth={1.8}
          />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            dir="ltr"
            placeholder="••••••••••"
            required
            minLength={1}
            maxLength={72}
            aria-invalid={Boolean(state.errors?.password)}
            aria-describedby={
              state.errors?.password ? "password-error" : undefined
            }
            className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 ps-11 text-left text-sm text-ink outline-none transition-all duration-500 ease-cinematic placeholder:text-ink-faint/60 hover:border-white/20 focus:border-emerald/60 focus:bg-white/[0.05] focus:shadow-[0_0_0_4px_rgba(16,185,129,0.1),0_0_28px_-10px_rgba(16,185,129,0.9)] aria-invalid:border-danger/50"
          />
        </div>
        <FieldError id="password-error" messages={state.errors?.password} />
      </div>

      <LoginButton />

      <p className="pt-1 text-center text-[12px] text-ink-faint">
        جديد في حياة؟{" "}
        <Link
          href="/signup"
          className="font-semibold text-emerald transition-colors duration-300 hover:text-ink"
        >
          ابدأ رحلتك
        </Link>
      </p>
    </form>
  );
}

function LoginButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="btn-shimmer group relative mt-2 flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[linear-gradient(100deg,#10B981_0%,#34D399_50%,#0D9488_100%)] text-[13px] font-bold text-[#04140d] shadow-[0_14px_34px_-16px_rgba(16,185,129,0.9),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all duration-500 ease-spring hover:-translate-y-0.5 hover:shadow-[0_0_44px_-8px_rgba(16,185,129,0.85),inset_0_1px_0_rgba(255,255,255,0.5)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald active:translate-y-0 disabled:cursor-progress disabled:opacity-80"
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-[#04140d]/30 border-t-[#04140d]"
          />
          <span>جارٍ الدخول...</span>
        </>
      ) : (
        <>
          <span>تسجيل الدخول</span>
          <ArrowLeft className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:-translate-x-1" />
        </>
      )}
    </button>
  );
}

/** شارة خصوصية صغيرة أسفل البطاقة */
export function LoginPrivacyNote() {
  return (
    <p className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-ink-faint/80">
      <ShieldCheck className="h-3 w-3 text-emerald/70" strokeWidth={1.9} />
      مساحة خاصة بك — بياناتك ملكك ويمكنك تصديرها في أي وقت.
    </p>
  );
}
