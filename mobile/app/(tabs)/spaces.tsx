import { useRouter } from "expo-router";
import { Layers, Sparkles } from "lucide-react-native";
import { useMemo } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { DOMAINS, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { toDateKey } from "@/lib/date";
import { buildDomainProgressMap } from "@/lib/practices";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { DomainCard } from "@/components/spaces/domain-card";
import type { DomainScore } from "@/types/life";

export default function SpacesScreen() {
  const router = useRouter();
  const domains = useLifeOSStore((state) => state.domains);
  const practiceEntries = useLifeOSStore((state) => state.practiceEntries);
  const manualLogs = useLifeOSStore((state) => state.manualLogs);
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
        DOMAINS.map((domain) => [
          domain.key,
          {
            ...domains[domain.key],
            score: progressByDomain[domain.key].score,
            completed: progressByDomain[domain.key].completed,
            total: progressByDomain[domain.key].total,
          },
        ]),
      ) as Record<DomainKey, DomainScore>,
    [domains, progressByDomain],
  );

  return (
    <Screen
      header={
        <ScreenHeader
          eyebrow="حياة • ميكرو-تطبيقاتك"
          title="المساحات"
          subtitle="ست مساحات مستقلة، كل واحدة بمحركها ونبضها، ثم يجمعها الديوان."
          accentColor={colors.sky}
          actionIcon={Sparkles}
          actionLabel="فتح الإضافة السريعة"
          onAction={() => router.push("/magic")}
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(500)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-4"
          glowColor={colors.sky}
          intensity={26}
        >
          <View className="flex-row items-start gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-400/10">
              <Layers size={19} color={colors.sky} />
            </View>
            <View className="flex-1 items-start">
              <AppText variant="bodySemiBold">النموذج الفيدرالي</AppText>
              <AppText
                variant="caption"
                color={colors.muted}
                className="mt-1 leading-5"
              >
                كل مجال يعمل باستقلال: له أهدافه وعاداته وخريطته. والديوان لا
                يبتلعها، بل يقرأ نبضها ويجمعها في صورة واحدة.
              </AppText>
            </View>
          </View>
          <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-white/5 bg-white/[0.025] px-3 py-2">
            <AppText variant="micro" color={colors.emeraldLight}>
              محرك محلي
            </AppText>
            <View className="h-1 w-1 rounded-full bg-white/20" />
            <AppText variant="micro" color={colors.sky}>
              نبض مستقل
            </AppText>
            <View className="h-1 w-1 rounded-full bg-white/20" />
            <AppText variant="micro" color={colors.purple}>
              ديوان جامع
            </AppText>
          </View>
        </GlassCard>
      </Animated.View>

      <View className="mb-3 flex-row items-center justify-between">
        <AppText variant="heading">مجالاتك</AppText>
        <AppText variant="micro" color={colors.faint}>
          6 مساحات
        </AppText>
      </View>

      <View className="flex-row flex-wrap justify-between">
        {DOMAINS.map((domain, index) => (
          <Animated.View
            key={domain.key}
            entering={FadeInDown.delay(80 + index * 55).duration(480)}
            style={{ width: "48.5%" }}
          >
            <DomainCard
              domain={domain}
              score={computedDomains[domain.key]}
              onPress={() => router.push(`/spaces/${domain.key}`)}
            />
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}
