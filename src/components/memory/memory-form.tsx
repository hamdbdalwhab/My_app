"use client";

import { useActionState } from "react";

import { createMemoryAction } from "@/lib/actions/memory";
import { initialActionState } from "@/lib/actions/state";

import { Alert } from "@/components/ui/alert";
import { FieldError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";

export function MemoryForm({
  goals,
  returnTo,
}: {
  goals: Array<{ id: string; title: string }>;
  returnTo: string;
}) {
  const [state, formAction] = useActionState(
    createMemoryAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="returnTo" value={returnTo} />

      {state.status === "error" && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}

      <div>
        <Label htmlFor="memory-title">عنوان الذكرى</Label>
        <Input
          id="memory-title"
          name="title"
          placeholder="ماذا تريد أن تحفظه من هذا اليوم؟"
          required
          minLength={2}
          maxLength={120}
          aria-invalid={Boolean(state.errors?.title)}
          aria-describedby={
            state.errors?.title ? "memory-title-error" : undefined
          }
        />
        <FieldError id="memory-title-error" messages={state.errors?.title} />
      </div>

      <div>
        <Label htmlFor="memory-body">التفاصيل (اختياري)</Label>
        <Textarea
          id="memory-body"
          name="body"
          placeholder="فكرة، شعور، درس، أو لحظة تستحق البقاء..."
          maxLength={4000}
          aria-invalid={Boolean(state.errors?.body)}
        />
        <FieldError messages={state.errors?.body} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="memory-date">التاريخ</Label>
          <Input
            id="memory-date"
            name="occurredAt"
            type="date"
            aria-invalid={Boolean(state.errors?.occurredAt)}
          />
          <FieldError messages={state.errors?.occurredAt} />
        </div>

        <div>
          <Label htmlFor="memory-goal">الهدف المرتبط (اختياري)</Label>
          <Select
            id="memory-goal"
            name="goalId"
            defaultValue=""
            aria-invalid={Boolean(state.errors?.goalId)}
          >
            <option value="">بلا هدف محدد</option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </Select>
          <FieldError messages={state.errors?.goalId} />
        </div>
      </div>

      <SubmitButton className="w-full" pendingText="جارٍ حفظ الذكرى...">
        احفظ الذكرى
      </SubmitButton>
    </form>
  );
}
