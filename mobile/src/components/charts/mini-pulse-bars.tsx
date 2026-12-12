import { View } from "react-native";

import type { ReportDay } from "@/lib/reports";

type MiniPulseBarsProps = {
  days: ReportDay[];
  color: string;
  height?: number;
};

export function MiniPulseBars({
  days,
  color,
  height = 30,
}: MiniPulseBarsProps) {
  return (
    <View
      accessible
      accessibilityLabel={`نبض آخر ${days.length} أيام`}
      className="flex-row items-end gap-1"
      style={{ height }}
    >
      {days.map((day, index) => (
        <View
          key={day.date}
          className="flex-1 overflow-hidden rounded-t-sm bg-white/[0.04]"
          style={{ height: "100%", justifyContent: "flex-end" }}
        >
          <View
            style={{
              height: `${Math.max(day.score > 0 ? 8 : 3, day.score)}%`,
              backgroundColor: day.score > 0 ? color : "rgba(255,255,255,0.07)",
              opacity: index === days.length - 1 ? 1 : 0.5,
              borderTopLeftRadius: 3,
              borderTopRightRadius: 3,
            }}
          />
        </View>
      ))}
    </View>
  );
}
