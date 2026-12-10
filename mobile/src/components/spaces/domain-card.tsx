import { ChevronLeft } from "lucide-react-native";
import { Pressable, View } from "react-native";

import type { DomainDefinition } from "@/constants/domains";
import { colors } from "@/constants/theme";
import type { DomainScore } from "@/types/life";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";

type DomainCardProps = {
  domain: DomainDefinition;
  score: DomainScore;
  onPress: () => void;
};

export function DomainCard({ domain, score, onPress }: DomainCardProps) {
  const Icon = domain.icon;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`فتح مساحة ${domain.label}`}
      onPress={onPress}
      style={({ pressed }) => ({
        width: "100%",
        opacity: pressed ? 0.72 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <GlassCard
        className="mb-3 h-full"
        contentClassName="p-4"
        glowColor={domain.color}
        intensity={24}
      >
        <View className="flex-row items-start justify-between">
          <View
            className="h-10 w-10 items-center justify-center rounded-2xl border border-white/5"
            style={{ backgroundColor: domain.softColor }}
          >
            <Icon size={19} color={domain.color} strokeWidth={2} />
          </View>
          <View className="rounded-full border border-white/10 bg-white/5 px-2 py-1">
            <AppText variant="micro" color={domain.color}>
              {score.score}%
            </AppText>
          </View>
        </View>

        <AppText variant="subtitle" className="mt-3" style={{ fontSize: 17 }}>
          {domain.label}
        </AppText>
        <AppText
          variant="micro"
          color={colors.muted}
          numberOfLines={2}
          style={{ marginTop: 4, lineHeight: 16, minHeight: 32 }}
        >
          {domain.description}
        </AppText>

        <View className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
          <View
            className="h-full rounded-full"
            style={{
              width: `${score.score}%`,
              backgroundColor: domain.color,
            }}
          />
        </View>

        <View className="mt-3 flex-row items-center justify-between">
          <AppText variant="micro" color={colors.faint}>
            {score.completed}/{score.total || "—"}
          </AppText>
          <View className="flex-row items-center gap-1">
            <AppText variant="micro" color={domain.color}>
              ادخل
            </AppText>
            <ChevronLeft size={12} color={domain.color} />
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}
