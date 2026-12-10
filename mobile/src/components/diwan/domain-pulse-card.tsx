import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { Pressable, useWindowDimensions, View } from "react-native";

import { DOMAINS, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import type { DomainScore } from "@/types/life";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";

type DomainPulseCardProps = {
  domains: Record<DomainKey, DomainScore>;
};

export function DomainPulseCard({ domains }: DomainPulseCardProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const cardWidthClass = width < 360 ? "w-[48.5%]" : "w-[31.5%]";

  return (
    <GlassCard
      className="mb-5"
      contentClassName="p-5"
      glowColor={colors.sky}
      intensity={26}
    >
      <View className="flex-row items-center justify-between">
        <View className="items-start">
          <AppText variant="micro" color={colors.sky}>
            النبض المحلي
          </AppText>
          <AppText variant="heading" className="mt-1">
            نبض المجالات
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="فتح كل المساحات"
          onPress={() => router.push("/spaces")}
          className="flex-row items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <AppText variant="micro" color={colors.muted}>
            كل المساحات
          </AppText>
          <ChevronLeft size={13} color={colors.muted} />
        </Pressable>
      </View>

      <View className="mt-4 flex-row flex-wrap justify-between gap-y-2">
        {DOMAINS.map((domain) => {
          const score = domains[domain.key].score;
          const Icon = domain.icon;

          return (
            <Pressable
              key={domain.key}
              accessibilityRole="button"
              accessibilityLabel={`فتح مساحة ${domain.label}`}
              onPress={() => router.push(`/spaces/${domain.key}`)}
              className={`${cardWidthClass} rounded-2xl border border-white/5 bg-white/[0.035] p-3`}
              style={({ pressed }) => ({
                opacity: pressed ? 0.72 : 1,
              })}
            >
              <View className="flex-row items-center justify-between">
                <View
                  className="h-8 w-8 items-center justify-center rounded-xl"
                  style={{ backgroundColor: domain.softColor }}
                >
                  <Icon size={16} color={domain.color} strokeWidth={2} />
                </View>
                <AppText variant="micro" color={domain.color}>
                  {score}%
                </AppText>
              </View>
              <AppText variant="bodyMedium" className="mt-2">
                {domain.label}
              </AppText>
              <View className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(score, 0)}%`,
                    backgroundColor: domain.color,
                  }}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </GlassCard>
  );
}
