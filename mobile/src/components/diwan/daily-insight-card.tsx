import { Sparkles } from "lucide-react-native";
import { View } from "react-native";

import { DOMAIN_BY_KEY, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { formatPercent } from "@/lib/format";
import { getBestDomain, getScoreLabel } from "@/lib/scoring";
import type { DomainScore } from "@/types/life";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";

type DailyInsightCardProps = {
  domains: Record<DomainKey, DomainScore>;
};

export function DailyInsightCard({ domains }: DailyInsightCardProps) {
  const best = getBestDomain(domains);
  const bestDomain = DOMAIN_BY_KEY[best.key];

  return (
    <GlassCard
      contentClassName="p-5"
      glowColor={bestDomain.color}
      intensity={26}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View
            className="h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: bestDomain.softColor }}
          >
            <Sparkles size={17} color={bestDomain.color} />
          </View>
          <View className="items-start">
            <AppText variant="micro" color={bestDomain.color}>
              خلاصة الديوان
            </AppText>
            <AppText variant="heading">أعلى نبض اليوم</AppText>
          </View>
        </View>
        <View className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
          <AppText variant="micro" color={colors.muted}>
            {getScoreLabel(best.score)}
          </AppText>
        </View>
      </View>

      <AppText variant="body" className="mt-4 leading-7">
        {`أعلى نبض اليوم في ${bestDomain.label} بنسبة ${formatPercent(best.score)}. اترك أثرًا صغيرًا هناك، ثم عُد إلى بقية حياتك.`}
      </AppText>

      <View className="mt-4 flex-row items-center justify-between border-t border-white/5 pt-3">
        <AppText variant="caption" color={colors.emeraldLight}>
          خطوة واحدة تكفي لتبدأ.
        </AppText>
        <AppText variant="micro" color={colors.faint}>
          حياة واحدة. منظومة واحدة.
        </AppText>
      </View>
    </GlassCard>
  );
}
