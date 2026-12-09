import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Database,
  Download,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import { PreferencesForm } from "@/components/settings/preferences-form";
import { ProfileForm } from "@/components/settings/profile-form";
import { buttonStyles } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getProfileData } from "@/lib/data/profile";
import { formatDate } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: "الإعدادات",
};

export default async function SettingsPage() {
  const user = await requireOnboardedUser();
  const profile = await getProfileData(user.id);

  if (!profile) {
    notFound();
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="مساحتك"
        title="الإعدادات"
        description="اضبط مساحتك كما تناسبك: اسمك، توقيتك، أدوارك، ومجالات حياتك. وبياناتك تبقى ملكك."
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Card>
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary">
                <UserRound className="h-4 w-4" />
              </span>
              <div>
                <CardTitle>الملف الشخصي</CardTitle>
                <CardDescription>اسمك وتوقيتك المحلي.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ProfileForm
              user={{
                name: profile.name,
                email: profile.email,
                timezone: profile.timezone,
              }}
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <Database className="h-4 w-4" />
                </span>
                <div>
                  <CardTitle>بياناتك</CardTitle>
                  <CardDescription>
                    أنت تملك بياناتك، ويمكنك أخذها معك.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-7 text-muted">
                صدّر نسخة كاملة من بياناتك بصيغة JSON: ملفك الشخصي، أدوارك،
                مجالاتك، أهدافك، مهامك، وذاكرتك. لا نُدرج كلمة المرور أو أسرار
                الجلسة.
              </p>
              <Link
                href="/api/export"
                className={buttonStyles({
                  variant: "secondary",
                  size: "md",
                  className: "w-full",
                })}
              >
                <Download className="h-4 w-4" />
                تصدير بياناتي
              </Link>
              <p className="flex items-start gap-1.5 text-[11px] leading-5 text-muted">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                التصدير متاح في أي وقت، بلا شروط.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-surface-2 text-muted">
                  <LogOut className="h-4 w-4" />
                </span>
                <div>
                  <CardTitle>الجلسة</CardTitle>
                  <CardDescription>
                    عضو منذ {formatDate(profile.createdAt, profile.timezone)}.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form action="/api/logout" method="post">
                <button
                  id="settings-logout"
                  type="submit"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  <LogOut className="h-4 w-4" />
                  تسجيل الخروج
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>الأدوار والمجالات</CardTitle>
              <CardDescription>
                غيّر ما تعيشه الآن. سنحترم اختياراتك، ولن نُخفي أثرها.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <PreferencesForm
            initialRoleKeys={profile.roles.map((role) => role.key)}
            initialDomainKeys={profile.domains.map(
              (membership) => membership.domain.key,
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
