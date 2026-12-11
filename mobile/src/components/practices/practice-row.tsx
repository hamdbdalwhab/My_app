import * as Haptics from "expo-haptics";
import { Check, Minus, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { colors } from "@/constants/theme";
import { getPracticeProgress, isPracticeComplete } from "@/lib/practices";
import type { PracticeDefinition, PracticeEntry } from "@/types/life";
import { AppText } from "@/components/ui/app-text";
import { ProgressBar } from "@/components/ui/progress-bar";

type PracticeRowProps = {
  practice: PracticeDefinition;
  entry?: PracticeEntry;
  accentColor?: string;
  onChange: (value: number) => void;
  onToggle: () => void;
};

export function PracticeRow({
  practice,
  entry,
  accentColor = colors.emerald,
  onChange,
  onToggle,
}: PracticeRowProps) {
  const value = Math.max(0, entry?.value ?? 0);
  const progress = Math.round(getPracticeProgress(practice, entry) * 100);
  const complete = isPracticeComplete(practice, entry);
  const binary = practice.kind === "boolean" || practice.target <= 1;
  const displayValue =
    practice.unit === "دقيقة" || practice.unit === "صفحة" || practice.unit === "خطوة"
      ? `${value} / ${practice.target} ${practice.unit}`
      : `${value} / ${practice.target} ${practice.unit}`;

  const change = (next: number) => {
    void Haptics.selectionAsync();
    onChange(Math.max(0, next));
  };

  return (
    <View className="rounded-2xl border border-white/[0.055] bg-white/[0.022] p-3.5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 items-start">
          <View className="flex-row items-center gap-2">
            <AppText variant="bodyMedium" style={{ fontSize: 14 }}>
              {practice.title}
            </AppText>
            <View
              className="rounded-full px-1.5 py-0.5"
              style={{
                backgroundColor: practice.required
                  ? `${accentColor}18`
                  : "rgba(245,158,11,0.12)",
              }}
            >
              <AppText
                variant="micro"
                color={practice.required ? accentColor : colors.amber}
                style={{ fontSize: 8.5 }}
              >
                {practice.required ? "أساسي" : "سنة"}
              </AppText>
            </View>
          </View>
          {practice.subtitle ? (
            <AppText
              variant="micro"
              color={colors.faint}
              className="mt-1"
              numberOfLines={1}
            >
              {practice.subtitle}
            </AppText>
          ) : null}
        </View>
        <AppText
          variant="micro"
          color={complete ? accentColor : colors.muted}
          style={{ fontSize: 10 }}
        >
          {displayValue}
        </AppText>
      </View>

      <ProgressBar
        value={progress}
        color={accentColor}
        height={5}
        className="mt-3"
      />

      <View className="mt-2.5 flex-row items-center justify-between">
        {binary ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              complete ? `إلغاء ${practice.title}` : `إتمام ${practice.title}`
            }
            accessibilityState={{ checked: complete }}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onToggle();
            }}
            className="flex-row items-center gap-1.5 rounded-xl border px-3 py-2"
            style={{
              borderColor: complete ? `${accentColor}55` : "rgba(255,255,255,0.09)",
              backgroundColor: complete ? `${accentColor}16` : "rgba(255,255,255,0.025)",
            }}
          >
            <Check
              size={14}
              color={complete ? accentColor : colors.faint}
              strokeWidth={2.4}
            />
            <AppText
              variant="micro"
              color={complete ? accentColor : colors.muted}
            >
              {complete ? "تم" : "إتمام"}
            </AppText>
          </Pressable>
        ) : (
          <View className="flex-row items-center gap-1.5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`إنقاص ${practice.title}`}
              onPress={() => change(value - practice.step)}
              className="h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025]"
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Minus size={14} color={colors.muted} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`زيادة ${practice.title}`}
              onPress={() => change(value + practice.step)}
              className="h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025]"
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Plus size={14} color={colors.text} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`إكمال ${practice.title}`}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onToggle();
              }}
              className="rounded-lg border px-2.5 py-2"
              style={{
                borderColor: complete
                  ? `${accentColor}55`
                  : "rgba(255,255,255,0.08)",
                backgroundColor: complete
                  ? `${accentColor}16`
                  : "rgba(255,255,255,0.025)",
              }}
            >
              <AppText
                variant="micro"
                color={complete ? accentColor : colors.muted}
              >
                {complete ? "اكتمل" : "إكمال"}
              </AppText>
            </Pressable>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`تصفير ${practice.title}`}
          onPress={() => change(0)}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
            تصفير
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}