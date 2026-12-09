"use client";

import { useActionState, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

import { completeOnboardingAction } from "@/lib/actions/onboarding";
import { initialActionState } from "@/lib/actions/state";
import { DOMAIN_BY_KEY } from "@/lib/catalog/domains";
import { cn } from "@/lib/utils/cn";

import { RoleDomainFields } from "@/components/preferences/role-domain-fields";
import { Alert } from "@/components/ui/alert";
import { buttonStyles } from "@/components/ui/button";
import { FieldError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";

const STEPS = [
  { number: 1, label: "أنت", hint: "البداية" },
  { number: 2, label: "أدوارك", hint: "السياق" },
  { number: 3, label: "مجالاتك", hint: "المساحة" },
] as const;

export function OnboardingWizard({
  user,
}: {
  user: { name: string; email: string };
}) {
  const [state, formAction] = useActionState(
    completeOnboardingAction,
    initialActionState,
  );
  const timezoneInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [name, setName] = useState(user.name);
  const [selection, setSelection] = useState<{
    roleKeys: string[];
    domainKeys: string[];
  }>({ roleKeys: [], domainKeys: [] });
  const [firstGoalTitle, setFirstGoalTitle] = useState("");
  const [firstGoalDomainKey, setFirstGoalDomainKey] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [roleError, setRoleError] = useState<string>();
  const [domainError, setDomainError] = useState<string>();

  const effectiveFirstGoalDomainKey = selection.domainKeys.includes(
    firstGoalDomainKey,
  )
    ? firstGoalDomainKey
    : "";

  const selectedDomains = selection.domainKeys
    .flatMap((key) => {
      const domain = DOMAIN_BY_KEY.get(key);
      return domain ? [domain] : [];
    })
    .sort((first, second) => first.order - second.order);

  const nameErrors = [
    ...(nameError ? [nameError] : []),
    ...(state.errors?.name ?? []),
  ];
  const roleErrors = [
    ...(roleError ? [roleError] : []),
    ...(state.errors?.roleKeys ?? []),
  ];
  const domainErrors = [
    ...(domainError ? [domainError] : []),
    ...(state.errors?.domainKeys ?? []),
  ];

  function goNext() {
    if (step === 1) {
      if (name.trim().length < 2) {
        setNameError("اكتب اسمك أولًا، ولو كان اسمًا مختصرًا.");
        return;
      }
      setNameError(undefined);
      setStep(2);
      return;
    }

    if (step === 2) {
      if (selection.roleKeys.length === 0) {
        setRoleError("اختر دورًا واحدًا على الأقل لنفهم سياق حياتك.");
        return;
      }
      setRoleError(undefined);
      setStep(3);
    }
  }

  function goBack() {
    setStep((current) => Math.max(1, current - 1));
  }

  function handleFinalSubmit(event: React.MouseEvent<HTMLButtonElement>) {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected && timezoneInputRef.current) {
        timezoneInputRef.current.value = detected;
      }
    } catch {
      // Keep the default timezone if detection is unavailable.
    }

    if (name.trim().length < 2) {
      event.preventDefault();
      setNameError("اكتب اسمك أولًا.");
      setStep(1);
      return;
    }

    if (selection.roleKeys.length === 0) {
      event.preventDefault();
      setRoleError("اختر دورًا واحدًا على الأقل.");
      setStep(2);
      return;
    }

    if (selection.domainKeys.length === 0) {
      event.preventDefault();
      setDomainError("اختر مجالًا واحدًا على الأقل.");
      setStep(3);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              تأسيس المساحة
            </p>
            <h1 className="mt-2 font-display text-3xl text-foreground sm:text-4xl">
              لنُؤسّس مساحتك
            </h1>
          </div>
          <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
            خطوة {step} من {STEPS.length}
          </span>
        </div>

        <ol className="flex items-center gap-2" aria-label="خطوات التهيئة">
          {STEPS.map((item, index) => {
            const isComplete = step > item.number;
            const isCurrent = step === item.number;

            return (
              <li
                key={item.number}
                className="flex flex-1 items-center gap-2"
                aria-current={isCurrent ? "step" : undefined}
              >
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-colors",
                    isComplete
                      ? "border-primary bg-primary text-primary-foreground"
                      : isCurrent
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-surface text-muted",
                  )}
                >
                  {isComplete ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  ) : (
                    item.number
                  )}
                </span>
                <span className="hidden sm:block">
                  <span
                    className={cn(
                      "block text-xs font-semibold",
                      isCurrent ? "text-primary" : "text-muted",
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="block text-[10px] text-muted/70">
                    {item.hint}
                  </span>
                </span>
                {index < STEPS.length - 1 ? (
                  <span
                    className={cn(
                      "mx-1 h-px flex-1",
                      step > item.number ? "bg-primary/40" : "bg-border",
                    )}
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>

      <form action={formAction} className="space-y-8">
        <input
          ref={timezoneInputRef}
          type="hidden"
          name="timezone"
          defaultValue="Asia/Riyadh"
        />

        {state.status === "error" && state.message ? (
          <Alert tone="error">{state.message}</Alert>
        ) : null}

        <div className={cn(step !== 1 && "hidden")}>
          <div className="rounded-2xl border border-border bg-surface-2/50 p-5 sm:p-6">
            <div className="mb-5 flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-semibold">
                  أهلًا بك، {user.name || "أيها الإنسان"}
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  هذه مساحتك الشخصية. لن نطلب منك أن تكون شخصًا آخر، بل أن نفهم
                  حياتك كما هي.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">اسمك</Label>
                <Input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError(undefined);
                  }}
                  autoComplete="name"
                  placeholder="كيف تحب أن نناديك؟"
                  required
                  minLength={2}
                  maxLength={80}
                  aria-invalid={nameErrors.length > 0}
                  aria-describedby={
                    nameErrors.length ? "name-error" : undefined
                  }
                />
                <FieldError id="name-error" messages={nameErrors} />
              </div>
              <div>
                <Label htmlFor="email-display">بريدك الإلكتروني</Label>
                <Input
                  id="email-display"
                  value={user.email}
                  readOnly
                  dir="ltr"
                  className="cursor-not-allowed bg-surface-2/70 text-left text-muted"
                  aria-describedby="email-hint"
                />
                <p id="email-hint" className="mt-2 text-xs text-muted">
                  هذا هو بريد الدخول إلى مساحتك.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            يمكنك تغيير اسمك وأدوارك ومجالاتك في أي وقت من الإعدادات.
          </p>
        </div>

        <div className={cn(step === 1 && "hidden")}>
          <RoleDomainFields
            visible={step === 1 ? "none" : step === 2 ? "roles" : "domains"}
            roleErrors={roleErrors}
            domainErrors={domainErrors}
            onChange={setSelection}
          />
        </div>

        <div className={cn(step !== 3 && "hidden")}>
          <div className="rounded-2xl border border-accent/25 bg-accent-soft/35 p-5 sm:p-6">
            <div className="mb-4 flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                <Target className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold">
                  اختياري: ما أول هدف تريد أن تبدأ به؟
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  هدف واحد صغير يكفي لنبدأ. يمكنك إضافته الآن أو تركه لاحقًا.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
              <div>
                <Label htmlFor="firstGoalTitle">عنوان الهدف</Label>
                <Input
                  id="firstGoalTitle"
                  name="firstGoalTitle"
                  value={firstGoalTitle}
                  onChange={(event) => setFirstGoalTitle(event.target.value)}
                  placeholder="مثال: أن أقرأ ١٠ صفحات كل يوم"
                  maxLength={160}
                  aria-invalid={Boolean(state.errors?.firstGoalTitle)}
                />
                <FieldError messages={state.errors?.firstGoalTitle} />
              </div>
              <div>
                <Label htmlFor="firstGoalDomainKey">المجال</Label>
                <Select
                  id="firstGoalDomainKey"
                  name="firstGoalDomainKey"
                  value={effectiveFirstGoalDomainKey}
                  onChange={(event) =>
                    setFirstGoalDomainKey(event.target.value)
                  }
                  disabled={selectedDomains.length === 0}
                >
                  <option value="">بلا مجال محدد</option>
                  {selectedDomains.map((domain) => (
                    <option key={domain.key} value={domain.key}>
                      {domain.name}
                    </option>
                  ))}
                </Select>
                <FieldError messages={state.errors?.firstGoalDomainKey} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className={buttonStyles({ variant: "ghost", size: "md" })}
            >
              <ArrowRight className="h-4 w-4" />
              السابق
            </button>
          ) : (
            <span className="hidden sm:block" />
          )}

          {step < 3 ? (
            <button
              id="onboarding-next"
              type="button"
              onClick={goNext}
              className={buttonStyles({ size: "md" })}
            >
              التالي
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <SubmitButton
              id="onboarding-submit"
              pendingText="جارٍ تأسيس مساحتك..."
              onClick={handleFinalSubmit}
            >
              ابدأ رحلتي
              <ArrowLeft className="h-4 w-4" />
            </SubmitButton>
          )}
        </div>
      </form>
    </div>
  );
}
