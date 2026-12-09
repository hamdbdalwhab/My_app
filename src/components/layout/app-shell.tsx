import { CursorSpotlight } from "@/components/dashboard/cursor-spotlight";
import { AppNav } from "./app-nav";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

type ShellUser = {
  name: string;
  email: string;
};

type ShellDomain = {
  key: string;
  name: string;
};

/**
 * AppShell — الهيكل الزجاجي لمساحة التطبيق.
 *
 * الخلفية ثلاث طبقات:
 * 1) شفق (Aurora) زمردي وسماوي يتحرك ببطء شديد خلف كل شيء.
 * 2) نقش هندسي إسلامي بدقة عالية وبشفافية 3.5% كطبقة ثابتة.
 * 3) حجاب تدرّجي (vignette) يعيد العمق ويُركّز العين على المحتوى.
 */
export function AppShell({
  user,
  activeDomains,
  todayLabel,
  hijriLabel,
  timeZone,
  children,
}: {
  user: ShellUser;
  activeDomains: ShellDomain[];
  todayLabel: string;
  hijriLabel: string;
  timeZone: string;
  children: React.ReactNode;
}) {
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <div className="hlo-theme relative min-h-screen overflow-x-clip bg-background text-foreground">
      {/* ---------- سحر الخلفية ---------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="aurora-blob -right-24 -top-32 h-[520px] w-[520px] bg-[radial-gradient(closest-side,rgba(16,185,129,0.32),transparent)]" />
        <div className="aurora-blob-sky -left-32 top-1/3 h-[560px] w-[560px] bg-[radial-gradient(closest-side,rgba(59,130,246,0.26),transparent)]" />
        <div
          className="aurora-blob bottom-[-160px] left-1/3 h-[460px] w-[460px] bg-[radial-gradient(closest-side,rgba(139,92,246,0.2),transparent)]"
          style={{ animationDelay: "-12s" }}
        />
        <div className="pattern-islamic absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_-10%,transparent_30%,rgba(7,11,20,0.85)_100%)]" />
      </div>

      <CursorSpotlight />

      <Sidebar user={user} domains={activeDomains} />

      <div className="lg:pr-[272px]">
        <TopBar
          firstName={firstName}
          fullName={user.name}
          todayLabel={todayLabel}
          hijriLabel={hijriLabel}
          timeZone={timeZone}
        />

        <main className="mx-auto w-full max-w-[1160px] px-3 pb-32 pt-4 sm:px-4 lg:px-6 lg:pb-14 lg:pt-5">
          {children}
        </main>
      </div>

      {/* ---------- شريط التنقل السفلي العائم (موبايل) ---------- */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-3 pb-3 lg:hidden">
        <div className="mx-auto max-w-md">
          <AppNav />
        </div>
      </div>
    </div>
  );
}
