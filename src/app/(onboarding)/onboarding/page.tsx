import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "تهيئة المساحة",
  description: "حدّد اسمك وأدوارك ومجالات حياتك لتبدأ رحلتك في حياة.",
};

export default async function OnboardingPage() {
  const user = await requireUser();

  if (user.onboardedAt) {
    redirect("/app");
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="surface-card p-6 sm:p-8 lg:p-10">
        <OnboardingWizard user={{ name: user.name, email: user.email }} />
      </div>
    </main>
  );
}
