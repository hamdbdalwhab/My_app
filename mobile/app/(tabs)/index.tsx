import { useRouter } from "expo-router";
import { Sparkles } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";

import { formatArabicDate, toDateKey } from "@/lib/date";
import { buildDomainProgressMap } from "@/lib/practices";
import { calculateWeeklyTrend } from "@/lib/scoring";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { LifeScoreCard } from "@/components/diwan/life-score-card";
import { BalanceRadarCard } from "@/components/diwan/balance-radar-card";
import { GlobalHeatmapCard } from "@/components/diwan/global-heatmap-card";
import { DomainPulseCard } from "@/components/diwan/domain-pulse-card";
import { DailyInsightCard } from "@/components/diwan/daily-insight-card";
import { TodayPlanCard } from "@/components/diwan/today-plan-card";
import { DOMAIN_KEYS, type DomainKey } from "@/constants/domains";
import type { DomainScore } from "@/types/life";

export default function DiwanScreen() {
  const router = useRouter();
  const domains = useLifeOSStore((state) => state.domains);
  const practiceEntries = useLifeOSStore((state) => state.practiceEntries);
  const manualLogs = useLifeOSStore((state) => state.manualLogs);
  const activityByDate = useLifeOSStore((state) => state.activityByDate);
  const ensureToday = useLifeOSStore((state) => state.ensureToday);

  useEffect(() => {
    ensureToday();
  }, [ensureToday]);

  const progressByDomain = useMemo(
    () =>
      buildDomainProgressMap(
        practiceEntries,
        toDateKey(new Date()),
        manualLogs,
      ),
    [manualLogs, practiceEntries],
  );

  const computedDomains = useMemo(
    () =>
      Object.fromEntries(
        DOMAIN_KEYS.map((key) => [
          key,
          {
            ...domains[key],
            score: progressByDomain[key].score,
            completed: progressByDomain[key].completed,
            total: progressByDomain[key].total,
          },
        ]),
      ) as Record<DomainKey, DomainScore>,
    [domains, progressByDomain],
  );

  const overallScore = useMemo(
    () =>
      Math.round(
        DOMAIN_KEYS.reduce(
          (sum, key) => sum + computedDomains[key].score,
          0,
        ) / DOMAIN_KEYS.length,
      ),
    [computedDomains],
  );

  const activeDomains = useMemo(
    () =>
      DOMAIN_KEYS.filter((key) => computedDomains[key].score > 0).length,
    [computedDomains],
  );

  const trend = useMemo(
    () => calculateWeeklyTrend(activityByDate),
    [activityByDate],
  );

  const radarScores = useMemo(
    () =>
      Object.fromEntries(
        DOMAIN_KEYS.map((key) => [key, computedDomains[key].score]),
      ) as Record<DomainKey, number>,
    [computedDomains],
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

      <TodayPlanCard />

      <Animated.View entering={FadeInDown.delay(100).duration(540)}>
        <BalanceRadarCard scores={radarScores} />
      </Animated.View>

      <GlobalHeatmapCard />

      <Animated.View entering={FadeInDown.delay(300).duration(540)}>
        <DomainPulseCard domains={computedDomains} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(380).duration(540)}>
        <DailyInsightCard domains={computedDomains} />
      </Animated.View>
    </Screen>
  );
}
