import * as Haptics from "expo-haptics";
import { Check, MoonStar } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { PRACTICES } from "@/constants/practices";
import { colors } from "@/constants/theme";
import {
  getPracticeEntryKey,
  PRAYER_STATUS_COLOR,
} from "@/lib/practices";
import type { PracticeEntries, PrayerStatus } from "@/types/life";
import { AppText } from "@/components/ui/app-text";

const PRAYERS = PRACTICES.filter(
  (practice) => practice.kind === "prayer" && practice.prayer,
);

const STATUS_OPTIONS: ReadonlyArray<{
  status: PrayerStatus;
  label: string;
}> = [
  { status: "congregation", label: "جماعة" },
  { status: "on_time", label: "وقت" },
  { status: "late", label: "تأخير" },
  { status: "missed", label: "فاتت" },
];

type PrayerBoardProps = {
  entries: PracticeEntries;
  date: string;
  onChange: (practiceId: string, status: PrayerStatus) => void;
  onClear: (practiceId: string) => void;
};

export function PrayerBoard({
  entries,
  date,
  onChange,
  onClear,
}: PrayerBoardProps) {
  const completed = PRAYERS.filter((practice) => {
    const entry = entries[getPracticeEntryKey(date, practice.id)];
    return entry && entry.value > 0 && entry.status !== "missed";
  }).length;

  return (
    <View className="rounded-[26px] border border-emerald-400/15 bg-emerald-400/[0.045] p-4">
      <View className="flex-row items-center justify-between">
        <View className="items-start">
          <AppText variant="micro" color={colors.emeraldLight}>
            عمود اليوم
          </AppText>
          <AppText variant="heading" className="mt-0.5">
            الصلوات الخمس
          </AppText>
        </View>
        <View className="flex-row items-center gap-2">
          {completed === 5 ? (
            <View className="h-7 w-7 items-center justify-center rounded-full bg-emerald-400/15">
              <Check size={15} color={colors.emeraldLight} strokeWidth={2.6} />
            </View>
          ) : (
            <MoonStar size={17} color={colors.emeraldLight} />
          )}
          <AppText variant="micro" color={colors.emeraldLight}>
            {completed}/5
          </AppText>
        </View>
      </View>

      <View className="mt-3.5 gap-2.5">
        {PRAYERS.map((practice) => {
          const entry = entries[getPracticeEntryKey(date, practice.id)];
          const status = entry?.status;
          const statusColor = status ? PRAYER_STATUS_COLOR[status] : colors.faint;

          return (
            <View
              key={practice.id}
              className="rounded-2xl border border-white/[0.055] bg-[#0A1222]/60 p-2.5"
            >
              <View className="flex-row items-center justify-between gap-2">
                <View className="flex-row items-center gap-2">
                  <View
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: statusColor }}
                  />
                  <AppText variant="bodyMedium" style={{ fontSize: 13.5 }}>
                    {practice.title}
                  </AppText>
                </View>
                <AppText
                  variant="micro"
                  color={status ? statusColor : colors.faint}
                  style={{ fontSize: 9.5 }}
                >
                  {status
                    ? STATUS_OPTIONS.find((option) => option.status === status)
                        ?.label
                    : "لم يُسجّل"}
                </AppText>
              </View>

              <View className="mt-2 flex-row gap-1.5">
                {STATUS_OPTIONS.map((option) => {
                  const selected = status === option.status;
                  const optionColor = PRAYER_STATUS_COLOR[option.status];

                  return (
                    <Pressable
                      key={option.status}
                      accessibilityRole="button"
                      accessibilityLabel={`${practice.title}: ${option.label}`}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        void Haptics.selectionAsync();
                        if (selected) {
                          onClear(practice.id);
                        } else {
                          onChange(practice.id, option.status);
                        }
                      }}
                      className="flex-1 items-center rounded-lg border py-1.5"
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.65 : 1,
                        borderColor: selected
                          ? `${optionColor}88`
                          : "rgba(255,255,255,0.06)",
                        backgroundColor: selected
                          ? `${optionColor}20`
                          : "rgba(255,255,255,0.018)",
                      })}
                    >
                      <AppText
                        variant="micro"
                        color={selected ? optionColor : colors.faint}
                        style={{ fontSize: 9 }}
                      >
                        {option.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>

      <AppText
        variant="micro"
        color={colors.faint}
        className="mt-3 leading-4"
        style={{ fontSize: 9 }}
      >
        اضغط على الحالة مرة أخرى لمسحها. الجماعة أعلى أثرًا، والفاتت لا تُحسب
        ضمن النبض.
      </AppText>
    </View>
  );
}