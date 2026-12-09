"use client";

import { useActionState } from "react";

import { createGoalAction } from "@/lib/actions/goals";
import { initialActionState } from "@/lib/actions/state";

import { Alert } from "@/components/ui/alert";
import { FieldError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";

export function GoalForm({
  domains,
}: {
  domains: Array<{ key: string; name: string }>;
}) {
  const [state, formAction] = useActionState(
    createGoalAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}

      <div>
        <Label htmlFor="goal-title">عنوان الهدف</Label>
        <Input
          id="goal-title"
          name="title"
          placeholder="ماذا تريد أن تحقق؟"
          required
          minLength={2}
          maxLength={160}
          aria-invalid={Boolean(state.errors?.title)}
          aria-describedby={
            state.errors?.title ? "goal-title-error" : undefined
          }
        />
        <FieldError id="goal-title-error" messages={state.errors?.title} />
      </div>

      <div>
        <Label htmlFor="goal-description">وصف مختصر (اختياري)</Label>
        <Textarea
          id="goal-description"
          name="description"
          placeholder="لماذا هذا الهدف مهم لك الآن؟"
          maxLength={2000}
          className="min-h-24"
          aria-invalid={Boolean(state.errors?.description)}
        />
        <FieldError messages={state.errors?.description} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="goal-domain">المجال</Label>
          <Select
            id="goal-domain"
            name="domainKey"
            defaultValue=""
            aria-invalid={Boolean(state.errors?.domainKey)}
          >
            <option value="">بلا مجال محدد</option>
            {domains.map((domain) => (
              <option key={domain.key} value={domain.key}>
                {domain.name}
              </option>
            ))}
          </Select>
          <FieldError messages={state.errors?.domainKey} />
        </div>

        <div>
          <Label htmlFor="goal-priority">الأولوية</Label>
          <Select
            id="goal-priority"
            name="priority"
            defaultValue="medium"
            aria-invalid={Boolean(state.errors?.priority)}
          >
            <option value="high">عالية</option>
            <option value="medium">متوسطة</option>
            <option value="low">منخفضة</option>
          </Select>
          <FieldError messages={state.errors?.priority} />
        </div>
      </div>

      <div>
        <Label htmlFor="goal-target-date">الموعد المستهدف (اختياري)</Label>
        <Input
          id="goal-target-date"
          name="targetDate"
          type="date"
          aria-invalid={Boolean(state.errors?.targetDate)}
        />
        <FieldError messages={state.errors?.targetDate} />
      </div>

      <SubmitButton className="w-full" pendingText="جارٍ إنشاء الهدف...">
        أنشئ الهدف
      </SubmitButton>
      <p className="text-center text-[11px] leading-5 text-muted">
        يمكنك إضافة المهام وربط الذكريات بالهدف بعد إنشائه.
      </p>
    </form>
  );
}
