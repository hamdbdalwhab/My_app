import {
  BookOpen,
  Calendar,
  Check,
  Flame,
  Heart,
  MoonStar,
  Sparkles,
  Star,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react-native";
import { useMemo } from "react";
import { ScrollView, View } from "react-native";

import { colors } from "@/constants/theme";
import {
  getAchievements,
  type AchievementStatus,
} from "@/lib/achievements";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressBar } from "@/components/ui/progress-bar";

const ICONS: Record<AchievementStatus["iconKey"], LucideIcon> = {
  spark: Sparkles,
  moon: MoonStar,
  book: BookOpen,
  mosque: Star,
  heart: Heart,
  target: Target,
  flame: Flame,
  trophy: Trophy,
  calendar: Calendar,
  star: Star,
};

export function AchievementsCard() {
  const entries = useLifeOSStore((state) => state.practiceEntries);
  const tasks = useLifeOSStore((state) => state.tasks);
  const goals = useLifeOSStore((state) => state.goals);

  const achievements = useMemo(
    () =>
      getAchievements({ entries, tasks, goals }).sort((a, b) => {
        if (a.unlocked !== b.unlocked) {
          return a.unlocked ? -1 : 1;
        }
        return b.percent - a.percent;
      }),
    [entries, goals, tasks],
  );

  const unlocked = achievements.filter((achievement) => achievement.unlocked).length;

  return (
    <GlassCard
      className="mb-5"
      contentClassName="p-5"
      glowColor={colors.amber}
      intensity={24}
    >
      <View className="flex-row items-center justify-between">
        <View className="items-start">
          <AppText variant="micro" color={colors.amber}>
            آثارك الصغيرة
          </AppText>
          <AppText variant="heading" className="mt-0.5">
            الإنجازات
          </AppText>
        </View>
        <View className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1">
          <AppText variant="micro" color={colors.amber}>
            {unlocked}/{achievements.length}
          </AppText>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingTop: 14, paddingBottom: 2 }}
      >
        {achievements.map((achievement) => {
          const Icon = ICONS[achievement.iconKey];
          return (
            <View
              key={achievement.id}
              className="w-[152px] rounded-2xl border p-3"
              style={{
                borderColor: achievement.unlocked
                  ? `${achievement.accent}55`
                  : "rgba(255,255,255,0.06)",
                backgroundColor: achievement.unlocked
                  ? `${achievement.accent}12`
                  : "rgba(255,255,255,0.022)",
              }}
            >
              <View className="flex-row items-center justify-between">
                <View
                  className="h-8 w-8 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${achievement.accent}18` }}
                >
                  <Icon
                    size={15}
                    color={achievement.unlocked ? achievement.accent : colors.faint}
                  />
                </View>
                {achievement.unlocked ? (
                  <View
                    className="h-5 w-5 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${achievement.accent}25` }}
                  >
                    <Check size={11} color={achievement.accent} strokeWidth={2.8} />
                  </View>
                ) : (
                  <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
                    {achievement.percent}%
                  </AppText>
                )}
              </View>
              <AppText
                variant="bodyMedium"
                color={achievement.unlocked ? achievement.accent : colors.text}
                className="mt-2"
                style={{ fontSize: 12 }}
                numberOfLines={1}
              >
                {achievement.title}
              </AppText>
              <AppText
                variant="micro"
                color={colors.faint}
                className="mt-0.5"
                style={{ fontSize: 8.5, lineHeight: 12 }}
                numberOfLines={2}
              >
                {achievement.description}
              </AppText>
              <ProgressBar
                value={achievement.percent}
                color={achievement.accent}
                height={4}
                className="mt-2"
              />
              <AppText
                variant="micro"
                color={colors.faint}
                className="mt-1"
                style={{ fontSize: 8 }}
              >
                {achievement.current} / {achievement.target} {achievement.unit}
              </AppText>
            </View>
          );
        })}
      </ScrollView>
    </GlassCard>
  );
}