import { AppShell } from "@/components/layout/app-shell";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getActiveDomains } from "@/lib/data/profile";
import { formatFullDate, formatHijriDate } from "@/lib/utils/date";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireOnboardedUser();
  const activeDomains = await getActiveDomains(user.id);
  const now = new Date();

  return (
    <AppShell
      user={{ name: user.name, email: user.email }}
      activeDomains={activeDomains}
      todayLabel={formatFullDate(now, user.timezone)}
      hijriLabel={formatHijriDate(now, user.timezone)}
      timeZone={user.timezone}
    >
      {children}
    </AppShell>
  );
}
