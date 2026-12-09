"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction, signupAction } from "@/lib/actions/auth";
import { initialActionState } from "@/lib/actions/state";

import { Alert } from "@/components/ui/alert";
import { FieldError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction] = useActionState(action, initialActionState);
  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="space-y-5">
      {state.message ? (
        <Alert tone={state.status === "error" ? "error" : "success"}>
          {state.message}
        </Alert>
      ) : null}

      {isSignup ? (
        <div>
          <Label htmlFor="name">الاسم</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="كيف تحب أن نناديك؟"
            required
            minLength={2}
            maxLength={80}
            aria-invalid={Boolean(state.errors?.name)}
            aria-describedby={state.errors?.name ? "name-error" : undefined}
          />
          <FieldError id="name-error" messages={state.errors?.name} />
        </div>
      ) : null}

      <div>
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
          className="text-left"
          placeholder="name@example.com"
          required
          maxLength={254}
          aria-invalid={Boolean(state.errors?.email)}
          aria-describedby={state.errors?.email ? "email-error" : undefined}
        />
        <FieldError id="email-error" messages={state.errors?.email} />
      </div>

      <div>
        <Label htmlFor="password">كلمة المرور</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          dir="ltr"
          className="text-left"
          placeholder="••••••••••"
          required
          minLength={isSignup ? 10 : 1}
          maxLength={72}
          aria-invalid={Boolean(state.errors?.password)}
          aria-describedby={
            state.errors?.password
              ? "password-error"
              : isSignup
                ? "password-hint"
                : undefined
          }
        />
        {isSignup ? (
          <p id="password-hint" className="mt-2 text-xs leading-5 text-muted">
            10 أحرف على الأقل. استخدم عبارة طويلة يسهل تذكرها ويصعب تخمينها.
          </p>
        ) : null}
        <FieldError id="password-error" messages={state.errors?.password} />
      </div>

      {isSignup ? (
        <div>
          <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            dir="ltr"
            className="text-left"
            placeholder="••••••••••"
            required
            minLength={10}
            maxLength={72}
            aria-invalid={Boolean(state.errors?.confirmPassword)}
            aria-describedby={
              state.errors?.confirmPassword
                ? "confirm-password-error"
                : undefined
            }
          />
          <FieldError
            id="confirm-password-error"
            messages={state.errors?.confirmPassword}
          />
        </div>
      ) : null}

      <SubmitButton
        className="w-full"
        pendingText={isSignup ? "جارٍ إنشاء مساحتك..." : "جارٍ الدخول..."}
      >
        {isSignup ? "أنشئ مساحتي" : "تسجيل الدخول"}
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        {isSignup ? "لديك مساحة بالفعل؟" : "جديد في حياة؟"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {isSignup ? "تسجيل الدخول" : "ابدأ رحلتك"}
        </Link>
      </p>

      {isSignup ? (
        <p className="text-center text-[11px] leading-5 text-muted">
          بإنشاء المساحة، أنت توافق على أن «حياة» مساحة شخصية لك، وأن بياناتك
          ملكك ويمكنك تصديرها في أي وقت.
        </p>
      ) : null}
    </form>
  );
}
