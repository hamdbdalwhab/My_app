import { TrendingDown, TrendingUp } from "lucide-react-native";
import { View } from "react-native";

import { colors } from "@/constants/theme";
import { formatTrend, getScoreLabel } from "@/lib/scoring";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { ScoreRing } from "@/components/diwan/score-ring";

type LifeScoreCardProps = {
  score: number;
  trend: number;
  activeDomains: number;
};

export function LifeScoreCard({
  score,
  trend,
  activeDomains,
}: LifeScoreCardProps) {
  const isPositive = trend >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <GlassCard
      className="mb-5"
      contentClassName="p-5"
      glowColor={colors.emerald}
      intensity={36}
    >
      <View className="flex-row items-center justify-between">
        <View className="items-start">
          <AppText variant="micro" color={colors.emeraldLight}>
            النظرة الكبرى
          </AppText>
          <AppText variant="heading" className="mt-0.5">
            توازنك العام
          </AppText>
        </View>
        <View className="flex-row items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1">
          <View className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
          <AppText variant="micro" color={colors.emeraldLight}>
            اليوم
          </AppText>
        </View>
      </View>

      <View className="mt-4 items-center">
        <ScoreRing score={score} />
        <View className="mt-2 flex-row items-center gap-2">
          <View
            className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${
              isPositive ? "bg-emerald-400/10" : "bg-rose-400/10"
            }`}
          >
            <TrendIcon
              size={13}
              color={isPositive ? colors.emeraldLight : colors.rose}
            />
            <AppText
              variant="micro"
              color={isPositive ? colors.emeraldLight : colors.rose}
            >
              {formatTrend(trend)}
            </AppText>
          </View>
          <AppText variant="caption">مقارنة بالأسبوع الماضي</AppText>
        </View>
      </View>

      <View className="mt-5 flex-row items-stretch justify-between border-t border-white/5 pt-4">
        <MiniStat label="المجالات النشطة" value={`${activeDomains}`} />
        <View className="w-px bg-white/5" />
        <MiniStat label="الحالة" value={getScoreLabel(score)} />
        <View className="w-px bg-white/5" />
        <MiniStat label="الإيقاع" value="أسبوعي" />
      </View>
    </GlassCard>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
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
