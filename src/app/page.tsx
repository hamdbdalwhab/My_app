import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";

const FEATURES: Array<{
  icon: LucideIcon;
  title: string;
  description: string;
}> = [
  {
    icon: Compass,
    title: "أدوار متعددة، إنسان واحد",
    description:
      "طالب، موظف، أب، باحث، صاحب مشروع... لا تُختزل حياتك في دور واحد. «حياة» تتسع لكل أدوارك دون أن تتناثر.",
  },
  {
    icon: Layers,
    title: "مجالات مترابطة",
    description:
      "الصحة تؤثر في العمل، والعمل يؤثر في الأسرة، والأسرة تؤثر في النفس. نربط المجالات بدل أن نعزلها في جزر منفصلة.",
  },
  {
    icon: Target,
    title: "أهداف ومهام واقعية",
    description:
      "حوّل ما يهمك إلى خطوات صغيرة قابلة للتنفيذ، وتابع التقدم دون ضغط أو تعقيد.",
  },
  {
    icon: BookOpen,
    title: "ذاكرة حياتية مستمرة",
    description:
      "احفظ الإنجازات والدروس واللحظات المهمة. لا تبدأ من الصفر كل مرة، بل ابنِ على ما عشته.",
  },
  {
    icon: ShieldCheck,
    title: "خصوصية وشفافية",
    description:
      "بياناتك ملكك. يمكنك تصديرها، وفهم ما نحفظه ولماذا. لا قرارات خفية، ولا بيع لبياناتك.",
  },
  {
    icon: Sparkles,
    title: "ذكاء بحدود",
    description:
      "المساعد الذكي لاحقًا سيكون بإذنك، وبمصادر واضحة، وقرارات تبقى لك. التقنية تخدمك ولا تستبدلك.",
  },
];

const STEPS = [
  {
    number: "١",
    title: "أنشئ مساحتك",
    description: "حساب واحد، وبداية هادئة. لا نطلب منك كل شيء في اليوم الأول.",
  },
  {
    number: "٢",
    title: "حدّد أدوارك ومجالاتك",
    description: "نفهم سياق حياتك، ونقترح المجالات التي تستحق التنظيم.",
  },
  {
    number: "٣",
    title: "ابدأ بهدف واحد",
    description:
      "هدف صغير، مهمة واضحة، وذكرى تُحفظ. الاستمرارية تُبنى خطوة بخطوة.",
  },
];

export default async function LandingPage() {
  const currentUser = await getCurrentUser();
  const primaryHref = !currentUser
    ? "/signup"
    : currentUser.onboardedAt
      ? "/app"
      : "/onboarding";
  const primaryLabel = !currentUser
    ? "ابدأ رحلتك"
    : currentUser.onboardedAt
      ? "ادخل مساحتك"
      : "أكمل التهيئة";

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="relative z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
            <Link
              href="#features"
              className="transition-colors hover:text-foreground"
            >
              المنظومة
            </Link>
            <Link
              href="#principles"
              className="transition-colors hover:text-foreground"
            >
              المبادئ
            </Link>
            <Link
              href="#how"
              className="transition-colors hover:text-foreground"
            >
              كيف تبدأ
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            {!currentUser ? (
              <Link
                href="/login"
                className={buttonStyles({ variant: "ghost", size: "sm" })}
              >
                تسجيل الدخول
              </Link>
            ) : null}
            <Link href={primaryHref} className={buttonStyles({ size: "sm" })}>
              {primaryLabel}
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 pattern-arabesque opacity-45"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-20">
            <div className="animate-rise">
              <Badge variant="accent" className="mb-5 px-3 py-1.5">
                <Sparkles className="h-3 w-3" />
                منظومة حياة عربية، إسلامية الهوية
              </Badge>
              <h1 className="font-display text-5xl leading-[1.12] text-foreground sm:text-6xl lg:text-7xl">
                حياة واحدة.
                <br />
                منظومة واحدة.
                <br />
                <span className="text-primary">ورحلة متصلة.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
                مساحة شخصية تجمع أدوارك ومجالات حياتك وأهدافك ومهامك وذاكرتك،
                لتعيش حياة أكثر وعيًا واستمرارية. ليست أداة لإدارة الوقت فقط، بل
                نظام يحفظ الإنسان في رحلته.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={primaryHref}
                  className={buttonStyles({ size: "lg", className: "gap-2" })}
                >
                  {primaryLabel}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="#features"
                  className={buttonStyles({
                    variant: "secondary",
                    size: "lg",
                  })}
                >
                  تعرّف على المنظومة
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  بياناتك ملكك، وقابلة للتصدير
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  بلا تعقيد، وبلا ضغط
                </span>
              </div>
            </div>

            <div className="relative animate-rise lg:pr-6">
              <div className="absolute -right-3 -top-3 z-10 rounded-2xl border border-accent/30 bg-accent-soft px-3 py-2 text-xs font-semibold text-[#7a5717] shadow-sm">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  الذاكرة الحياتية
                </span>
              </div>

              <div className="surface-card relative overflow-hidden p-5 sm:p-6">
                <div className="pointer-events-none absolute inset-0 pattern-arabesque opacity-25" />
                <div className="relative">
                  <div className="flex items-start justify-between border-b border-border pb-4">
                    <div>
                      <p className="text-xs text-muted">لوحة اليوم</p>
                      <p className="mt-1 font-display text-2xl">
                        السلام عليكم، عبد الله
                      </p>
                    </div>
                    <span className="rounded-xl bg-primary-soft px-2.5 py-1.5 text-[10px] font-semibold text-primary">
                      الثلاثاء
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[
                      { label: "أهداف نشطة", value: "٤" },
                      { label: "مهام اليوم", value: "٣" },
                      { label: "ذكرى", value: "١٢" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-border/80 bg-surface-2/50 p-3"
                      >
                        <p className="text-[10px] text-muted">{stat.label}</p>
                        <p className="mt-1 font-display text-xl">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold">أهم أهدافك</p>
                      <span className="text-[10px] text-muted">
                        هذا الأسبوع
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {[
                        {
                          title: "إنهاء مسودة مشروع التخرج",
                          domain: "الدراسة",
                          progress: 68,
                        },
                        {
                          title: "بناء روتين نوم صحي",
                          domain: "الصحة",
                          progress: 42,
                        },
                        {
                          title: "قراءة كتاب في السيرة",
                          domain: "القراءة",
                          progress: 25,
                        },
                      ].map((goal) => (
                        <div
                          key={goal.title}
                          className="rounded-xl border border-border/75 bg-surface/80 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[11px] font-semibold">
                              {goal.title}
                            </p>
                            <Badge
                              variant="primary"
                              className="shrink-0 py-0.5 text-[9px]"
                            >
                              {goal.domain}
                            </Badge>
                          </div>
                          <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${goal.progress}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-border/75 bg-surface/80 p-3">
                    <p className="mb-2 text-xs font-semibold">مهام اليوم</p>
                    <div className="space-y-2">
                      {[
                        { title: "مراجعة الفصل الثالث", done: true },
                        { title: "اتصال بالعائلة", done: false },
                        { title: "٣٠ دقيقة مشي", done: false },
                      ].map((task) => (
                        <div
                          key={task.title}
                          className="flex items-center gap-2"
                        >
                          <span
                            className={
                              task.done
                                ? "grid h-4 w-4 place-items-center rounded-full bg-primary text-white"
                                : "h-4 w-4 rounded-full border border-border-strong bg-white"
                            }
                          >
                            {task.done ? (
                              <Check className="h-2.5 w-2.5" />
                            ) : null}
                          </span>
                          <span
                            className={
                              task.done
                                ? "text-[11px] text-muted line-through"
                                : "text-[11px] text-foreground"
                            }
                          >
                            {task.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-2 z-10 rounded-2xl border border-primary/15 bg-surface px-3 py-2 text-xs font-semibold text-primary shadow-sm">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  تقدمت خطوة اليوم
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="border-y border-border/70 bg-surface/55"
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                لماذا حياة؟
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                لأن حياتك ليست قائمة مهام.
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted">
                الإنسان كائن متصل: إيمانه يؤثر في عمله، وصحته تؤثر في علاقاته،
                وذاكرته تصنع مستقبله. بنينا «حياة» لتحترم هذا الاتصال.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-border bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_20px_40px_-34px_rgb(27_42_35/0.45)]"
                  >
                    <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-base font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-muted">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="principles"
          className="relative overflow-hidden bg-primary text-primary-foreground"
        >
          <div className="pointer-events-none absolute inset-0 pattern-arabesque-light opacity-80" />
          <div className="relative mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 lg:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-soft/80">
              مبادئنا
            </p>
            <blockquote className="mt-5 font-display text-3xl leading-[1.5] sm:text-4xl lg:text-5xl">
              «الإنسان قبل النظام،
              <br />
              والمعنى قبل البيانات.»
            </blockquote>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-white/65">
              لا نطلب من الإنسان أن يختار بين حياته وأدواته. نبني أدوات تحفظ
              إنسانيته، وتخدم استمراريته، وتبقى تحت قراره. الهوية الإسلامية أصل
              في التصميم، لا طبقة تُضاف لاحقًا.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {["خصوصية", "شفافية", "استمرارية", "توازن", "حرية القرار"].map(
                (principle) => (
                  <span
                    key={principle}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/70"
                  >
                    {principle}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        <section id="how">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  البداية
                </p>
                <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                  لا تحتاج إلى نظام كامل.
                  <br />
                  تحتاج إلى خطوة أولى.
                </h2>
                <p className="mt-4 text-sm leading-7 text-muted">
                  «حياة» تبدأ معك صغيرة، ثم تتسع مع حياتك. ثلاث خطوات فقط، وأنت
                  داخل مساحتك.
                </p>
                <Link
                  href={primaryHref}
                  className={buttonStyles({
                    className: "mt-6",
                    size: "md",
                  })}
                >
                  {primaryLabel}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>

              <ol className="space-y-4">
                {STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="flex gap-4 rounded-2xl border border-border bg-surface p-5"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft font-display text-xl text-[#7a5717]">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-7 text-muted">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="pb-16 sm:pb-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-surface p-8 text-center sm:p-12">
              <div className="pointer-events-none absolute inset-0 pattern-arabesque opacity-40" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  ابدأ اليوم
                </p>
                <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                  حياتك تستحق مساحة تحفظها.
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted">
                  أنشئ مساحتك الشخصية، واختر أدوارك ومجالاتك، وابدأ بهدف واحد.
                  الباقي سيأتي خطوة بخطوة.
                </p>
                <Link
                  href={primaryHref}
                  className={buttonStyles({
                    size: "lg",
                    className: "mt-7",
                  })}
                >
                  {primaryLabel}
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 bg-surface/50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Logo />
          <p className="text-xs leading-6 text-muted">
            «حياة» — مساحة شخصية عربية. بياناتك ملكك، ورحلتك تبقى لك.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted">
            <Link href="/login" className="hover:text-foreground">
              الدخول
            </Link>
            <Link href="/signup" className="hover:text-foreground">
              إنشاء مساحة
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
