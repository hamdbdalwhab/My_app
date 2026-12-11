import * as Haptics from "expo-haptics";
import { Check, Trash2 } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { DOMAIN_BY_KEY } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { formatArabicShortDate, fromDateKey, toDateKey } from "@/lib/date";
import type { LifeTask } from "@/types/life";
import { AppText } from "@/components/ui/app-text";

const PRIORITY_LABEL: Record<LifeTask["priority"], string> = {
  high: "مهمة عالية",
  medium: "مهمة متوسطة",
  low: "مهمة عادية",
};

const PRIORITY_COLOR: Record<LifeTask["priority"], string> = {
  high: colors.rose,
  medium: colors.amber,
  low: colors.faint,
};

function dueLabel(dueDate: string): string {
  const today = toDateKey(new Date());
  if (dueDate === today) {
    return "اليوم";
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dueDate === toDateKey(tomorrow)) {
    return "غدًا";
  }

  return formatArabicShortDate(fromDateKey(dueDate));
}

type TaskRowProps = {
  task: LifeTask;
  onToggle: () => void;
  onDelete?: () => void;
  compact?: boolean;
};

export function TaskRow({ task, onToggle, onDelete, compact = false }: TaskRowProps) {
  const domain = DOMAIN_BY_KEY[task.domain];

  return (
    <View
      className={`rounded-2xl border border-white/[0.055] bg-white/[0.022] ${
        compact ? "p-3" : "p-3.5"
      }`}
    >
      <View className="flex-row items-start gap-2.5">
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={task.title}
          accessibilityState={{ checked: task.done }}
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onToggle();
          }}
          className="mt-0.5 h-6 w-6 items-center justify-center rounded-lg border"
          style={{
            borderColor: task.done ? `${colors.emeraldLight}88` : "rgba(255,255,255,0.14)",
            backgroundColor: task.done ? "rgba(16,185,129,0.18)" : "transparent",
          }}
        >
          {task.done ? (
            <Check size={14} color={colors.emeraldLight} strokeWidth={2.8} />
          ) : null}
        </Pressable>

        <View className="flex-1 items-start">
          <AppText
            variant="bodyMedium"
            color={task.done ? colors.faint : colors.text}
            style={{
              fontSize: 14,
              textDecorationLine: task.done ? "line-through" : "none",
            }}
          >
            {task.title}
          </AppText>
          <View className="mt-1 flex-row flex-wrap items-center gap-1.5">
            <View
              className="rounded-full px-1.5 py-0.5"
              style={{ backgroundColor: domain.softColor }}
            >
              <AppText variant="micro" color={domain.color} style={{ fontSize: 8.5 }}>
                {domain.shortLabel}
              </AppText>
            </View>
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
              {dueLabel(task.dueDate)}
              {task.startTime ? ` · ${task.startTime}` : ""}
            </AppText>
            {!compact && task.priority !== "low" ? (
              <View className="flex-row items-center gap-1">
                <View
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: PRIORITY_COLOR[task.priority] }}
                />
                <AppText
                  variant="micro"
                  color={PRIORITY_COLOR[task.priority]}
                  style={{ fontSize: 8.5 }}
                >
                  {PRIORITY_LABEL[task.priority]}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        {onDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`حذف ${task.title}`}
            hitSlop={8}
            onPress={onDelete}
            style={({ pressed }) => ({ opacity: pressed ? 0.55 : 0.75 })}
          >
            <Trash2 size={14} color={colors.faint} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}