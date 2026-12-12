import { View } from "react-native";

import { DOMAINS, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { BalanceRadar } from "@/components/diwan/balance-radar";

type BalanceRadarCardProps = {
  scores: Record<DomainKey, number>;
};

export function BalanceRadarCard({ scores }: BalanceRadarCardProps) {
  return (
    <GlassCard
      className="mb-5"
      contentClassName="p-5"
      glowColor={colors.sky}
      intensity={30}
    >
      <View className="flex-row items-start justify-between">
        <View className="items-start">
          <AppText variant="micro" color={colors.sky}>
            أبعاد متصلة، حياة واحدة
          </AppText>
          <AppText variant="heading" className="mt-1">
            رادار التوازن
          </AppText>
        </View>
        <View className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
          <AppText variant="micro" color={colors.muted}>
            {DOMAINS.length} مجالات
          </AppText>
        </View>
      </View>

      <AppText variant="caption" className="mt-1">
        شكل اهتمامك اليوم، لا شكل إنجازك فقط.
      </AppText>

      <View className="mt-2">
        <BalanceRadar scores={scores} />
      </View>

      <View className="mt-3 flex-row flex-wrap justify-between gap-y-2">
        {DOMAINS.map((domain) => (
          <View
            key={domain.key}
            className="flex-row items-center justify-between rounded-2xl border border-white/5 bg-white/[0.035] px-2 py-2"
            style={{ width: "31.5%" }}
          >
            <View className="flex-row items-center gap-1.5">
              <View
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: domain.color }}
              />
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 8 }}>
                {domain.shortLabel}
              </AppText>
            </View>
            <AppText variant="micro" color={domain.color} style={{ fontSize: 8 }}>
              {scores[domain.key]}%
            </AppText>
          </View>
        ))}
      </View>
    </GlassCard>
  );
}
