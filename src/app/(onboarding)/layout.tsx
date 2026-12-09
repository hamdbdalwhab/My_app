import { Logo } from "@/components/brand/logo";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 pattern-arabesque opacity-35"
        aria-hidden="true"
      />
      <header className="relative z-10 border-b border-border/70 bg-background/75 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo />
          <form action="/api/logout" method="post">
            <button
              type="submit"
              className="text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              تسجيل الخروج
            </button>
          </form>
        </div>
      </header>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
