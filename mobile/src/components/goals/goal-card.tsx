import * as Haptics from "expo-haptics";
import {
  Check,
  Minus,
  Plus,
  Target,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { colors } from "@/constants/theme";
import { formatArabicShortDate, fromDateKey } from "@/lib/date";
import {
  getGoalDaysRemaining,
  getLinkedPracticeName,
  type GoalProgress,
} from "@/lib/goals";
import type { LifeGoal } from "@/types/life";
import { AppText } from "@/components/ui/app-text";
import { ProgressBar } from "@/components/ui/progress-bar";

type GoalCardProps = {
  goal: LifeGoal;
  progress: GoalProgress;
  accentColor?: string;
  onToggleMilestone: (milestoneId: string) => void;
  onAddMilestone: (title: string) => void;
  onToggleDone: () => void;
  onDelete: () => void;
  onAdjustManual?: (delta: number) => void;
};

export function GoalCard({
  goal,
  progress,
  accentColor = colors.emerald,
  onToggleMilestone,
  onAddMilestone,
  onToggleDone,
  onDelete,
  onAdjustManual,
}: GoalCardProps) {
  const [showMilestoneInput, setShowMilestoneInput] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const linkedPractice = getLinkedPracticeName(goal);
  const daysRemaining = getGoalDaysRemaining(goal);
  const done = goal.status === "done" || progress.complete;

  const submitMilestone = () => {
    if (!milestoneTitle.trim()) {
      return;
    }
    onAddMilestone(milestoneTitle);
    setMilestoneTitle("");
    setShowMilestoneInput(false);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View className="rounded-2xl border border-white/[0.06] bg-white/[0.022] p-4">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 items-start">
          <View className="flex-row items-center gap-2">
            <View
              className="h-7 w-7 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${accentColor}18` }}
            >
              <Target size={14} color={accentColor} />
            </View>
            <AppText variant="bodySemiBold" style={{ fontSize: 14 }}>
              {goal.title}
            </AppText>
          </View>
          <View className="mt-1.5 flex-row flex-wrap items-center gap-1.5">
            {linkedPractice ? (
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 9 }}>
                مرتبط بـ {linkedPractice}
              </AppText>
            ) : (
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 9 }}>
                قياس يدوي
              </AppText>
            )}
            {goal.targetDate ? (
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
                · {formatArabicShortDate(fromDateKey(goal.targetDate))}
              </AppText>
            ) : null}
            {daysRemaining !== null ? (
              <AppText
                variant="micro"
                color={daysRemaining < 0 ? colors.rose : colors.faint}
                style={{ fontSize: 9 }}
              >
                · {daysRemaining < 0 ? "فات الموعد" : `${daysRemaining} يومًا`}
              </AppText>
            ) : null}
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={done ? "إعادة فتح الهدف" : "إتمام الهدف"}
            hitSlop={6}
            onPress={() => {
              void Haptics.selectionAsync();
              onToggleDone();
            }}
            className="h-7 w-7 items-center justify-center rounded-lg border"
            style={{
              borderColor: done ? `${accentColor}66` : "rgba(255,255,255,0.08)",
              backgroundColor: done ? `${accentColor}16` : "transparent",
            }}
          >
            <Check size={13} color={done ? accentColor : colors.faint} strokeWidth={2.5} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`حذف هدف ${goal.title}`}
            hitSlop={6}
            onPress={onDelete}
            style={({ pressed }) => ({ opacity: pressed ? 0.55 : 0.7 })}
          >
            <Trash2 size={14} color={colors.faint} />
          </Pressable>
        </View>
      </View>

      <View className="mt-3.5 flex-row items-end justify-between">
        <AppText variant="micro" color={colors.muted} style={{ fontSize: 9.5 }}>
          {progress.label}
        </AppText>
        <AppText variant="bodySemiBold" color={accentColor} style={{ fontSize: 13 }}>
          {progress.percent}%
        </AppText>
      </View>
      <ProgressBar value={progress.percent} color={accentColor} className="mt-1.5" />

      {goal.metric.type === "manual" && onAdjustManual ? (
        <View className="mt-3 flex-row items-center justify-end gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إنقاص التقدم"
            onPress={() => {
              void Haptics.selectionAsync();
              onAdjustManual(-10);
            }}
            className="h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025]"
          >
            <Minus size={13} color={colors.muted} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="زيادة التقدم"
            onPress={() => {
              void Haptics.selectionAsync();
              onAdjustManual(10);
            }}
            className="h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025]"
          >
            <Plus size={13} color={colors.text} />
          </Pressable>
        </View>
      ) : null}

      {goal.milestones.length > 0 ? (
        <View className="mt-3.5 gap-2 border-t border-white/[0.055] pt-3">
          {goal.milestones.map((milestone) => (
            <Pressable
              key={milestone.id}
              accessibilityRole="checkbox"
              accessibilityLabel={milestone.title}
              accessibilityState={{ checked: milestone.done }}
              onPress={() => {
                void Haptics.selectionAsync();
                onToggleMilestone(milestone.id);
              }}
              className="flex-row items-center gap-2"
            >
              <View
                className="h-4 w-4 items-center justify-center rounded border"
                style={{
                  borderColor: milestone.done
                    ? `${accentColor}77`
                    : "rgba(255,255,255,0.12)",
                  backgroundColor: milestone.done
                    ? `${accentColor}16`
                    : "transparent",
                }}
              >
                {milestone.done ? (
                  <Check size={10} color={accentColor} strokeWidth={2.8} />
                ) : null}
              </View>
              <AppText
                variant="micro"
                color={milestone.done ? colors.faint : colors.muted}
                style={{
                  fontSize: 10,
                  textDecorationLine: milestone.done ? "line-through" : "none",
                }}
              >
                {milestone.title}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : null}

      {showMilestoneInput ? (
        <View className="mt-3 flex-row items-center gap-2">
          <TextInput
            value={milestoneTitle}
            onChangeText={setMilestoneTitle}
            placeholder="محطة جديدة"
            placeholderTextColor={colors.faint}
            className="flex-1 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-right font-body text-xs text-ink"
            style={{ writingDirection: "rtl" }}
            onSubmitEditing={submitMilestone}
            autoFocus
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إضافة محطة"
            onPress={submitMilestone}
            className="h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accentColor}20` }}
          >
            <Plus size={15} color={accentColor} />
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إضافة محطة للهدف"
          onPress={() => setShowMilestoneInput(true)}
          className="mt-3 flex-row items-center gap-1 self-start"
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Plus size={11} color={colors.faint} />
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
            إضافة محطة
          </AppText>
        </Pressable>
      )}
    </View>
  );
}