import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth/auth-form";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "إنشاء مساحة",
  description: "أنشئ مساحتك الشخصية في حياة وابدأ رحلتك.",
};

export default async function SignupPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.onboardedAt ? "/app" : "/onboarding");
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          البداية
        </p>
        <h1 className="mt-2 font-display text-4xl text-foreground">
          أنشئ مساحتك
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          دقيقة واحدة، ثم نبدأ معًا بفهم حياتك واختيار أول خطوة.
        </p>
      </div>

      <div className="surface-card p-6 sm:p-7">
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
