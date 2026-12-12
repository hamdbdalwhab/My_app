import * as Haptics from "expo-haptics";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import {
  ARABIC_WEEKDAY_INITIALS,
  addDays,
  formatArabicShortDate,
  fromDateKey,
  startOfWeek,
  toDateKey,
} from "@/lib/date";
import {
  getDayScoreForDate,
  getHeatmapColor,
  getScoreLabel,
} from "@/lib/scoring";
import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";
import type { DayActivity, HeatmapDay, HeatmapWeek } from "@/types/life";

type GlobalHeatmapProps = {
  activityByDate: Record<string, DayActivity>;
  weeks?: number;
  endDate?: Date;
};

const CELL_GAP = 3;
const DAY_LABEL_WIDTH = 18;
const LEGEND_COLORS = ["#064E3B", "#047857", "#059669", "#10B981"] as const;

function buildWeeks(
  activityByDate: Record<string, DayActivity>,
  weekCount: number,
  endDate: Date,
): HeatmapWeek[] {
  const currentWeekStart = startOfWeek(endDate);
  const firstWeekStart = addDays(currentWeekStart, -(weekCount - 1) * 7);
  const todayKey = toDateKey(endDate);

  return Array.from({ length: weekCount }, (_, weekIndex) => {
    const weekStart = addDays(firstWeekStart, weekIndex * 7);
    const days: HeatmapDay[] = Array.from({ length: 7 }, (_, dayIndex) => {
      const date = addDays(weekStart, dayIndex);
      const dateKey = toDateKey(date);
      const isFuture = dateKey > todayKey;
      const hasData = Boolean(activityByDate[dateKey]);

      return {
        date: dateKey,
        dayOfWeek: dayIndex,
        score: isFuture ? 0 : getDayScoreForDate(activityByDate, dateKey),
        hasData: hasData && !isFuture,
        isFuture,
      };
    });

    return { start: toDateKey(weekStart), days };
  });
}

export function GlobalHeatmap({
  activityByDate,
  weeks = 16,
  endDate = new Date(),
}: GlobalHeatmapProps) {
  const [gridWidth, setGridWidth] = useState(0);
  const [selectedDate, setSelectedDate] = useState(toDateKey(endDate));
  const data = useMemo(
    () => buildWeeks(activityByDate, weeks, endDate),
    [activityByDate, endDate, weeks],
  );
  const cellSize =
    gridWidth > 0
      ? Math.max(
          8,
          Math.min(
            18,
            Math.floor((gridWidth - CELL_GAP * (weeks - 1)) / weeks),
          ),
        )
      : 14;
  const selectedDay = data
    .flatMap((week) => week.days)
    .find((day) => day.date === selectedDate);

  return (
    <View>
      <View className="flex-row">
        <View
          style={{
            width: DAY_LABEL_WIDTH,
            gap: CELL_GAP,
            paddingTop: 1,
          }}
        >
          {ARABIC_WEEKDAY_INITIALS.map((label, index) => (
            <View
              key={label}
              style={{ height: cellSize, justifyContent: "center" }}
            >
              <AppText
                variant="micro"
                color={colors.faint}
                style={{
                  fontSize: 8,
                  lineHeight: cellSize,
                  textAlign: "center",
                }}
                accessibilityLabel={`اليوم ${index + 1}`}
              >
                {label}
              </AppText>
            </View>
          ))}
        </View>

        <View
          className="flex-1"
          onLayout={(event) => {
            setGridWidth(Math.floor(event.nativeEvent.layout.width));
          }}
        >
          <View className="flex-row" style={{ gap: CELL_GAP }}>
            {data.map((week) => (
              <View key={week.start} style={{ gap: CELL_GAP }}>
                {week.days.map((day) => {
                  const selected = day.date === selectedDate;
                  const cellColor = day.isFuture
                    ? "rgba(255, 255, 255, 0.025)"
                    : getHeatmapColor(day.score, day.hasData);
                  const shouldGlow = day.hasData && day.score >= 70;

                  return (
                    <Pressable
                      key={day.date}
                      disabled={day.isFuture}
                      accessibilityRole="button"
                      accessibilityLabel={`${formatArabicShortDate(fromDateKey(day.date))}: ${
                        day.hasData ? `${day.score} بالمئة` : "لا يوجد تسجيل"
                      }`}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        void Haptics.selectionAsync();
                        setSelectedDate(day.date);
                      }}
                      style={({ pressed }) => [
                        styles.cell,
                        {
                          width: cellSize,
                          height: cellSize,
                          borderRadius: Math.max(3, cellSize * 0.28),
                          backgroundColor: cellColor,
                          opacity: day.isFuture ? 0.38 : pressed ? 0.7 : 1,
                          transform: [{ scale: pressed ? 0.88 : 1 }],
                          borderWidth: selected
                            ? 1.5
                            : day.hasData || day.isFuture
                              ? 0
                              : StyleSheet.hairlineWidth,
                          borderColor: selected
                            ? "rgba(255, 255, 255, 0.86)"
                            : "rgba(255, 255, 255, 0.045)",
                          shadowOpacity: shouldGlow ? 0.55 : 0,
                          shadowRadius: shouldGlow ? cellSize * 0.32 : 0,
                          elevation: shouldGlow ? 3 : 0,
                        },
                      ]}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-white/5 bg-white/[0.025] px-3 py-2">
        <AppText variant="micro" color={colors.muted}>
          {selectedDay
            ? `${formatArabicShortDate(fromDateKey(selectedDay.date))} • ${
                selectedDay.hasData
                  ? `${selectedDay.score}% ${getScoreLabel(selectedDay.score)}`
                  : "لا يوجد تسجيل"
              }`
            : "اختر يومًا لقراءة نبضه"}
        </AppText>
        <View className="flex-row items-center gap-1">
          <AppText variant="micro" color={colors.faint}>
            أقل
          </AppText>
          {LEGEND_COLORS.map((color) => (
            <View
              key={color}
              className="h-2 w-2 rounded-[2px]"
              style={{ backgroundColor: color }}
            />
          ))}
          <AppText variant="micro" color={colors.faint}>
            أكثر
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    shadowColor: colors.emerald,
    shadowOffset: { width: 0, height: 0 },
  },
});
