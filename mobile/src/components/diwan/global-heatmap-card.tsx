import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { colors } from "@/constants/theme";
import { getActivityStats } from "@/lib/scoring";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { GlobalHeatmap } from "@/components/diwan/global-heatmap";

export function GlobalHeatmapCard() {
  const router = useRouter();
  const activityByDate = useLifeOSStore((state) => state.activityByDate);
  const [endDate] = useState(() => new Date());
  const stats = useMemo(
    () => getActivityStats(activityByDate, 112, endDate),
    [activityByDate, endDate],
  );

  return (
    <Animated.View entering={FadeInDown.delay(240).duration(520)}>
      <GlassCard
        className="mb-5"
        contentClassName="p-5"
        glowColor={colors.emerald}
        intensity={28}
      >
        <View className="flex-row items-start justify-between">
          <View className="items-start">
            <AppText variant="micro" color={colors.emeraldLight}>
              أثرك عبر الزمن
            </AppText>
            <AppText variant="heading" className="mt-1">
              الخريطة الحياتية
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="عرض تفاصيل الخريطة"
            onPress={() => router.push("/heatmaps")}
            className="flex-row items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1"
            style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
          >
            <AppText variant="micro" color={colors.emeraldLight}>
              التفاصيل
            </AppText>
            <ChevronLeft size={11} color={colors.emeraldLight} />
          </Pressable>
        </View>

        <AppText variant="caption" className="mt-1">
          كل خلية يوم؛ وكل توهّج أثر صغير لا يضيع.
        </AppText>

        <View className="mt-4 flex-row items-stretch justify-between rounded-2xl border border-white/5 bg-white/[0.025] px-2 py-3">
          <HeatStat label="أيام النشاط" value={`${stats.activeDays}`} />
          <View className="w-px bg-white/5" />
          <HeatStat label="متوسط النبض" value={`${stats.averageScore}%`} />
          <View className="w-px bg-white/5" />
          <HeatStat label="أفضل نبض" value={`${stats.bestDay}%`} />
        </View>

        <View className="mt-4">
          <GlobalHeatmap activityByDate={activityByDate} endDate={endDate} />
        </View>
      </GlassCard>
    </Animated.View>
  );
}

function HeatStat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center">
      <AppText variant="bodySemiBold" color={colors.text}>
        {value}
      </AppText>
      <AppText variant="micro" color={colors.faint} style={{ marginTop: 2 }}>
        {label}
      </AppText>
    </View>
  );
}
