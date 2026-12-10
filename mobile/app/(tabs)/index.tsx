import { useRouter } from "expo-router";
import { Sparkles } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";

import { formatArabicDate } from "@/lib/date";
import { calculateWeeklyTrend } from "@/lib/scoring";
import {
  selectActiveDomainCount,
  selectOverallScore,
  useLifeOSStore,
} from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { LifeScoreCard } from "@/components/diwan/life-score-card";
import { BalanceRadarCard } from "@/components/diwan/balance-radar-card";
import { GlobalHeatmapCard } from "@/components/diwan/global-heatmap-card";
import { DomainPulseCard } from "@/components/diwan/domain-pulse-card";
import { DailyInsightCard } from "@/components/diwan/daily-insight-card";
import type { DomainKey } from "@/constants/domains";

export default function DiwanScreen() {
  const router = useRouter();
  const domains = useLifeOSStore((state) => state.domains);
  const activityByDate = useLifeOSStore((state) => state.activityByDate);
  const ensureToday = useLifeOSStore((state) => state.ensureToday);
  const overallScore = useLifeOSStore(selectOverallScore);
  const activeDomains = useLifeOSStore(selectActiveDomainCount);

  useEffect(() => {
    ensureToday();
  }, [ensureToday]);

  const trend = useMemo(
    () => calculateWeeklyTrend(activityByDate),
    [activityByDate],
  );

  const radarScores = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(domains).map(([key, value]) => [key, value.score]),
      ) as Record<DomainKey, number>,
    [domains],
  );

  return (
    <Screen
      header={
        <ScreenHeader
          eyebrow="حياة • لوحة الحياة الكبرى"
          title="الديوان"
          subtitle={formatArabicDate(new Date())}
          actionIcon={Sparkles}
          actionLabel="فتح الإضافة السريعة"
          onAction={() => router.push("/magic")}
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(520)}>
        <LifeScoreCard
          score={overallScore}
          trend={trend}
          activeDomains={activeDomains}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(540)}>
        <BalanceRadarCard scores={radarScores} />
      </Animated.View>

      <GlobalHeatmapCard />

      <Animated.View entering={FadeInDown.delay(300).duration(540)}>
        <DomainPulseCard domains={domains} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(380).duration(540)}>
        <DailyInsightCard domains={domains} />
      </Animated.View>
    </Screen>
  );
}
