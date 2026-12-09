import { Check, Pause, Play } from "lucide-react";

import { updateGoalStatusAction } from "@/lib/actions/goals";

import { SubmitButton } from "@/components/ui/submit-button";

export function GoalStatusForm({
  goalId,
  status,
}: {
  goalId: string;
  status: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "completed" ? (
        <form action={updateGoalStatusAction}>
          <input type="hidden" name="goalId" value={goalId} />
          <input type="hidden" name="status" value="completed" />
          <SubmitButton
            size="sm"
            pendingText="جارٍ الإكمال..."
            className="bg-success text-white hover:bg-success/90"
          >
            <Check className="h-3.5 w-3.5" />
            إكمال الهدف
          </SubmitButton>
        </form>
      ) : null}

      {status === "active" ? (
        <form action={updateGoalStatusAction}>
          <input type="hidden" name="goalId" value={goalId} />
          <input type="hidden" name="status" value="paused" />
          <SubmitButton
            size="sm"
            variant="secondary"
            pendingText="جارٍ الإيقاف..."
          >
            <Pause className="h-3.5 w-3.5" />
            إيقاف مؤقت
          </SubmitButton>
        </form>
      ) : null}

      {status === "paused" ? (
        <form action={updateGoalStatusAction}>
          <input type="hidden" name="goalId" value={goalId} />
          <input type="hidden" name="status" value="active" />
          <SubmitButton size="sm" pendingText="جارٍ التنشيط...">
            <Play className="h-3.5 w-3.5" />
            تنشيط الهدف
          </SubmitButton>
        </form>
      ) : null}

      {status === "completed" ? (
        <form action={updateGoalStatusAction}>
          <input type="hidden" name="goalId" value={goalId} />
          <input type="hidden" name="status" value="active" />
          <SubmitButton
            size="sm"
            variant="secondary"
            pendingText="جارٍ إعادة الفتح..."
          >
            <Play className="h-3.5 w-3.5" />
            إعادة فتح الهدف
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}
