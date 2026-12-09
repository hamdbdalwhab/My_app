"use client";

import { useActionState } from "react";
import { LockKeyhole } from "lucide-react";

import { createTaskAction } from "@/lib/actions/tasks";
import { initialActionState } from "@/lib/actions/state";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { FieldError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";

export function TaskForm({
  domains,
  goals,
  returnTo,
  defaultGoalId,
  lockedGoal,
  compact = false,
}: {
  domains: Array<{ key: string; name: string }>;
  goals: Array<{ id: string; title: string }>;
  returnTo: string;
  defaultGoalId?: string;
  lockedGoal?: { id: string; title: string };
  compact?: boolean;
}) {
  const [state, formAction] = useActionState(
    createTaskAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="returnTo" value={returnTo} />
      {lockedGoal ? (
        <input type="hidden" name="goalId" value={lockedGoal.id} />
      ) : null}

      {state.status === "error" && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}

      {lockedGoal ? (
        <div className="flex items-center gap-2 rounded-xl bg-surface-2/70 px-3 py-2 text-xs text-muted">
          <LockKeyhole className="h-3.5 w-3.5" />
          <span>ستُضاف المهمة إلى:</span>
          <Badge variant="primary" className="max-w-52 truncate">
            {lockedGoal.title}
          </Badge>
        </div>
      ) : null}

      <div>
        <Label htmlFor="task-title">عنوان المهمة</Label>
        <Input
          id="task-title"
          name="title"
          placeholder="خطوة صغيرة قابلة للتنفيذ"
          required
          minLength={2}
          maxLength={160}
          aria-invalid={Boolean(state.errors?.title)}
          aria-describedby={
            state.errors?.title ? "task-title-error" : undefined
          }
        />
        <FieldError id="task-title-error" messages={state.errors?.title} />
      </div>

      {!compact ? (
        <>
          <div>
            <Label htmlFor="task-notes">ملاحظات (اختياري)</Label>
            <Textarea
              id="task-notes"
              name="notes"
              placeholder="تفاصيل تساعدك عند التنفيذ..."
              maxLength={2000}
              className="min-h-20"
              aria-invalid={Boolean(state.errors?.notes)}
            />
            <FieldError messages={state.errors?.notes} />
          </div>

          {!lockedGoal ? (
            <div>
              <Label htmlFor="task-goal">الهدف المرتبط</Label>
              <Select
                id="task-goal"
                name="goalId"
                defaultValue={defaultGoalId ?? ""}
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
          ) : null}

          <div>
            <Label htmlFor="task-domain">المجال (اختياري)</Label>
            <Select
              id="task-domain"
              name="domainKey"
              defaultValue=""
              aria-invalid={Boolean(state.errors?.domainKey)}
            >
              <option value="">موروث من الهدف أو بلا مجال</option>
              {domains.map((domain) => (
                <option key={domain.key} value={domain.key}>
                  {domain.name}
                </option>
              ))}
            </Select>
            <FieldError messages={state.errors?.domainKey} />
          </div>
        </>
      ) : null}

      <div
        className={cn("grid gap-4", compact ? "grid-cols-2" : "sm:grid-cols-2")}
      >
        <div>
          <Label htmlFor="task-priority">الأولوية</Label>
          <Select
            id="task-priority"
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

        <div>
          <Label htmlFor="task-due-date">الموعد</Label>
          <Input
            id="task-due-date"
            name="dueDate"
            type="date"
            aria-invalid={Boolean(state.errors?.dueDate)}
          />
          <FieldError messages={state.errors?.dueDate} />
        </div>
      </div>

      <SubmitButton
        className="w-full"
        pendingText="جارٍ إضافة المهمة..."
        size={compact ? "md" : "md"}
      >
        أضف المهمة
      </SubmitButton>
    </form>
  );
}
