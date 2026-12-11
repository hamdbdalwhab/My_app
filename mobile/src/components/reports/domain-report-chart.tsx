import { useState } from "react";
import { Pressable, View } from "react-native";

import { colors } from "@/constants/theme";
import { formatArabicShortDate, fromDateKey } from "@/lib/date";
import type { ReportDay } from "@/lib/reports";
import { AppText } from "@/components/ui/app-text";

type DomainReportChartProps = {
  days: ReportDay[];
  accentColor?: string;
};

export function DomainReportChart({
  days,
  accentColor = colors.emerald,
}: DomainReportChartProps) {
  const [selectedIndex, setSelectedIndex] = useState(
    Math.max(0, days.length - 1),
  );
  const selected = days[selectedIndex];

  return (
    <View>
      <View className="h-28 flex-row items-end gap-[2px]">
        {days.map((day, index) => {
          const barHeight = day.score > 0 ? Math.max(5, day.score) : 3;
          const selectedBar = index === selectedIndex;
          return (
            <Pressable
              key={day.date}
              accessibilityRole="button"
              accessibilityLabel={`${formatArabicShortDate(
                fromDateKey(day.date),
              )}: ${day.score}%`}
              onPress={() => setSelectedIndex(index)}
              className="flex-1 items-center justify-end"
              style={{ height: "100%" }}
            >
              <View
                className="w-full rounded-t-[3px]"
                style={{
                  height: `${barHeight}%`,
                  backgroundColor:
                    day.score > 0 ? accentColor : "rgba(255,255,255,0.08)",
                  opacity: selectedBar ? 1 : day.hasEntries ? 0.55 : 0.25,
                }}
              />
            </Pressable>
          );
        })}
      </View>

      {selected ? (
        <View className="mt-3 flex-row items-center justify-between rounded-xl border border-white/[0.055] bg-white/[0.025] px-3 py-2">
          <View className="items-start">
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
              {formatArabicShortDate(fromDateKey(selected.date))}
            </AppText>
            <AppText variant="micro" color={colors.muted} style={{ fontSize: 9 }}>
              {selected.completed}/{selected.total} عناصر
            </AppText>
          </View>
          <AppText
            variant="bodySemiBold"
            color={selected.score > 0 ? accentColor : colors.faint}
            style={{ fontSize: 14 }}
          >
            {selected.score}%
          </AppText>
        </View>
      ) : null}
    </View>
  );
}