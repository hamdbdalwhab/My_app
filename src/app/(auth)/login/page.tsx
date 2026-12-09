import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";

import { GlowCard } from "@/components/auth/glow-card";
import { LoginForm, LoginPrivacyNote } from "@/components/auth/login-form";
import { LiquidLogo } from "@/components/brand/logo";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "ادخل إلى مساحتك الشخصية في حياة.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.onboardedAt ? "/app" : "/onboarding");
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 sm:py-14">
      {/* ===== مسرح الخلفية: شفق + نقش إسلامي + حلقات مدارية ===== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="aurora-blob -right-32 -top-40 h-[560px] w-[560px] bg-[radial-gradient(closest-side,rgba(16,185,129,0.28),transparent)]" />
        <div className="aurora-blob-sky -left-40 top-1/3 h-[600px] w-[600px] bg-[radial-gradient(closest-side,rgba(59,130,246,0.22),transparent)]" />
        <div
          className="aurora-blob bottom-[-220px] left-1/2 h-[540px] w-[540px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(245,158,11,0.14),transparent)]"
          style={{ animationDelay: "-10s" }}
        />
        <div className="pattern-islamic absolute inset-0" />

        {/* حلقات مدارية ثابتة تُبرز البطاقة كمركز للكون الصغير */}
        <div className="absolute left-1/2 top-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04]">
          <div className="absolute inset-12 rounded-full border border-white/[0.05]" />
          <div className="absolute inset-28 rounded-full border border-dashed border-emerald/10" />
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(16,185,129,0.05),transparent_70%)]" />
        </div>

        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_45%,transparent_15%,rgba(7,11,20,0.78)_100%)]" />
      </div>

      <div className="relative w-full max-w-[440px]">
        <div className="mb-7 flex flex-col items-center gap-3">
          <LiquidLogo href="/" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-ink-faint backdrop-blur-sm">
            منظومة الإنسان والحياة
          </span>
        </div>

        <GlowCard>
          <div className="mb-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/[0.08] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-gold/90">
              <Sparkles className="h-3 w-3" strokeWidth={1.9} />
              أهلاً بعودتك
            </span>
            <h1 className="text-gradient-emerald mt-3 font-display text-[27px] font-bold leading-tight sm:text-[30px]">
              ادخل إلى مساحتك
            </h1>
            <p className="mt-2 text-[12px] leading-6 text-ink-muted">
              حياتك تنتظرك — أكمل من حيث توقفت بخطوة واحدة.
            </p>
          </div>

          <LoginForm />
        </GlowCard>

        <LoginPrivacyNote />
      </div>
    </main>
  );
}
