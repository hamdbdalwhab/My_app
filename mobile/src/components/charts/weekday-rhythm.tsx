import { View } from "react-native";

import { colors } from "@/constants/theme";
import { ARABIC_WEEKDAY_INITIALS, ARABIC_WEEKDAYS } from "@/lib/date";
import { AppText } from "@/components/ui/app-text";

type WeekdayRhythmProps = {
  averages: number[];
  accentColor?: string;
};

export function WeekdayRhythm({
  averages,
  accentColor = colors.emerald,
}: WeekdayRhythmProps) {
  const bestIndex = averages.reduce(
    (best, value, index) => (value > (averages[best] ?? 0) ? index : best),
    0,
  );
  const bestValue = averages[bestIndex] ?? 0;
  const hasData = averages.some((value) => value > 0);

  if (!hasData) {
    return (
      <View>
        <View className="flex-row items-center justify-between px-1">
          {ARABIC_WEEKDAY_INITIALS.map((initial, index) => (
            <View key={initial} className="flex-1 items-center gap-2">
              <View
                className="h-8 w-8 items-center justify-center rounded-xl border border-white/[0.05] bg-white/[0.018]"
                style={{ opacity: 0.55 + index * 0.04 }}
              />
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                {initial}
              </AppText>
            </View>
          ))}
        </View>
        <View className="mt-3 flex-row items-center justify-between rounded-xl border border-dashed border-white/[0.07] bg-white/[0.018] px-3 py-2.5">
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
            لا يوجد إيقاع أسبوعي بعد
          </AppText>
          <AppText variant="micro" color={accentColor} style={{ fontSize: 8.5 }}>
            سجّل أول يوم
          </AppText>
        </View>
      </View>
    );
  }

  return (
    <View>
      <View className="h-24 flex-row items-end gap-1.5">
        {averages.slice(0, 7).map((value, index) => {
          const isBest = index === bestIndex && bestValue > 0;
          return (
            <View key={index} className="flex-1 items-center justify-end">
              <View className="h-3 items-center justify-end">
                {value > 0 ? (
                  <AppText
                    variant="micro"
                    color={isBest ? accentColor : colors.faint}
                    style={{ fontSize: 7.5 }}
                  >
                    {value}%
                  </AppText>
                ) : null}
              </View>
              <View
                className="w-full overflow-hidden rounded-t-md bg-white/[0.035]"
                style={{ height: 56, justifyContent: "flex-end" }}
              >
                <View
                  style={{
                    height: `${Math.max(value > 0 ? 8 : 2, value)}%`,
                    backgroundColor: value > 0 ? accentColor : "rgba(255,255,255,0.06)",
                    opacity: isBest ? 1 : value > 0 ? 0.52 : 1,
                    borderTopLeftRadius: 5,
                    borderTopRightRadius: 5,
                  }}
                />
              </View>
              <View
                className="mt-1.5 h-6 w-6 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: isBest ? `${accentColor}1F` : "transparent",
                }}
              >
                <AppText
                  variant="micro"
                  color={isBest ? accentColor : colors.faint}
                  style={{ fontSize: 8.5 }}
                >
                  {ARABIC_WEEKDAY_INITIALS[index]}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>

      <View className="mt-2 flex-row items-center justify-between rounded-xl border border-white/[0.045] bg-white/[0.02] px-3 py-2">
        <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
          {bestValue > 0 ? "أقوى إيقاع أسبوعي" : "لا يوجد إيقاع بعد"}
        </AppText>
        <AppText
          variant="micro"
          color={bestValue > 0 ? accentColor : colors.faint}
          style={{ fontSize: 9 }}
        >
          {bestValue > 0
            ? `${ARABIC_WEEKDAYS[bestIndex]} · ${bestValue}%`
            : "سجّل أول يوم"}
        </AppText>
      </View>
    </View>
  );
}
