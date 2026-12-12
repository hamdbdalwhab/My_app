import { useRouter } from "expo-router";
import {
  Calendar,
  ChevronRight,
  Flame,
  Grid,
  Layers,
} from "lucide-react-native";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { DOMAINS } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { GlobalHeatmapCard } from "@/components/diwan/global-heatmap-card";

const GUIDE_ROWS = [
  {
    icon: Grid,
    title: "خلية واحدة = يوم واحد",
    body: "كل مربع في المصفوفة يمثل يومًا محليًا من حياتك.",
    color: colors.emeraldLight,
  },
  {
    icon: Flame,
    title: "توهّج أعلى = نبض أعلى",
    body: "كلما اقترب اللون من الزمردي، ارتفع متوسط إنجاز مجالات ذلك اليوم.",
    color: colors.amber,
  },
  {
    icon: Layers,
    title: "المجموع = كل المجالات",
    body: `الخريطة العامة تجمع نبض ${DOMAINS.length} مجالات، دون أن تلغي خصوصية أي منها.`,
    color: colors.sky,
  },
] as const;

export default function HeatmapsScreen() {
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          eyebrow="حياة • ذاكرة الاستمرارية"
          title="الخرائط"
          subtitle={`نبضك عبر الزمن، مجمّعًا في مصفوفة واحدة من ${DOMAINS.length} مجالات.`}
          accentColor={colors.emerald}
          actionIcon={ChevronRight}
          actionLabel="رجوع"
          onAction={goBack}
        />
      }
    >
      <GlobalHeatmapCard />

      <Animated.View entering={FadeInDown.delay(120).duration(520)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-5"
          glowColor={colors.emerald}
          intensity={24}
        >
          <View className="flex-row items-center gap-2">
            <View className="h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/10">
              <Calendar size={16} color={colors.emeraldLight} />
            </View>
            <View className="items-start">
              <AppText variant="micro" color={colors.emeraldLight}>
                دليل سريع
              </AppText>
              <AppText variant="heading">كيف تقرأ الخريطة؟</AppText>
            </View>
          </View>

          <View className="mt-4 gap-3">
            {GUIDE_ROWS.map(({ icon: Icon, title, body, color }) => (
              <View key={title} className="flex-row items-start gap-3">
                <View className="mt-0.5 h-8 w-8 items-center justify-center rounded-xl border border-white/5 bg-white/[0.035]">
                  <Icon size={15} color={color} />
                </View>
                <View className="flex-1 items-start">
                  <AppText variant="bodyMedium">{title}</AppText>
                  <AppText
                    variant="caption"
                    color={colors.muted}
                    className="mt-0.5 leading-5"
                  >
                    {body}
                  </AppText>
                </View>
              </View>
            ))}
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(220).duration(520)}>
        <GlassCard
          contentClassName="p-5"
          glowColor={colors.purple}
          intensity={24}
        >
          <View className="flex-row items-center justify-between">
            <View className="items-start">
              <AppText variant="micro" color={colors.purple}>
                المرحلة القادمة
              </AppText>
              <AppText variant="heading" className="mt-1">
                خرائط المساحات
              </AppText>
            </View>
            <View className="rounded-full border border-purple-400/20 bg-purple-400/10 px-2.5 py-1">
              <AppText variant="micro" color={colors.purple}>
                قريبًا
              </AppText>
            </View>
          </View>
          <AppText
            variant="caption"
            color={colors.muted}
            className="mt-2 leading-5"
          >
            كل مساحة ستعرض مصفوفتها المحلية، ومصفوفة العادات الخاصة بها. أما
            الخريطة التي تراها الآن، فهي ديوان الأثر الجامع.
          </AppText>

          <View className="mt-4 flex-row flex-wrap gap-2">
            {DOMAINS.map((domain) => (
              <View
                key={domain.key}
                className="flex-row items-center gap-1.5 rounded-full border border-white/5 bg-white/[0.035] px-2.5 py-1.5"
              >
                <View
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: domain.color }}
                />
                <AppText variant="micro" color={colors.muted}>
                  {domain.shortLabel}
                </AppText>
              </View>
            ))}
          </View>
        </GlassCard>
      </Animated.View>
    </Screen>
  );
}
