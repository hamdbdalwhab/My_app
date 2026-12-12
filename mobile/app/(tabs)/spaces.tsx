import { useRouter } from "expo-router";
import { Layers, Sparkles } from "lucide-react-native";
import { useMemo } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import {
  CORE_DOMAINS,
  DOMAINS,
  EXPANSION_DOMAINS,
  type DomainKey,
} from "@/constants/domains";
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
          subtitle={`${DOMAINS.length} مساحات مستقلة، كل واحدة بمحركها ونبضها، ثم يجمعها الديوان.`}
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
        <AppText variant="heading">الأبعاد الأساسية</AppText>
        <AppText variant="micro" color={colors.faint}>
          {CORE_DOMAINS.length} مساحات
        </AppText>
      </View>

      <View className="flex-row flex-wrap justify-between">
        {CORE_DOMAINS.map((domain, index) => (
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

      <Animated.View entering={FadeInDown.delay(420).duration(480)}>
        <View className="mt-2 flex-row items-center justify-between">
          <View className="items-start">
            <AppText variant="heading">مساحات التوسع</AppText>
            <AppText variant="micro" color={colors.faint} className="mt-0.5">
              ثلاثة أبعاد تحوّل الحياة من نجاة إلى صدى
            </AppText>
          </View>
          <View className="rounded-full border border-pink-400/15 bg-pink-400/[0.06] px-2.5 py-1">
            <AppText variant="micro" color="#F9A8D4" style={{ fontSize: 8.5 }}>
              جديدة
            </AppText>
          </View>
        </View>

        <View className="mt-3 flex-row flex-wrap justify-between">
          {EXPANSION_DOMAINS.map((domain) => (
            <View
              key={domain.key}
              style={{ width: "48.5%" }}
            >
              <DomainCard
                domain={domain}
                score={computedDomains[domain.key]}
                onPress={() => router.push(`/spaces/${domain.key}`)}
              />
            </View>
          ))}
        </View>

        <GlassCard
          className="mb-5"
          contentClassName="p-4"
          glowColor="#EC4899"
          intensity={20}
        >
          <View className="flex-row items-center gap-2">
            <View className="h-7 w-7 items-center justify-center rounded-xl bg-pink-400/10">
              <Sparkles size={14} color="#F9A8D4" />
            </View>
            <AppText variant="micro" color={colors.muted} className="flex-1 leading-5">
              النفس والإبداع والأثر ليست مجالات إضافية فقط؛ إنها المساحات التي
              تمنع بقية حياتك من أن تصبح آلة إنتاج فقط.
            </AppText>
          </View>
        </GlassCard>
      </Animated.View>
    </Screen>
  );
}
