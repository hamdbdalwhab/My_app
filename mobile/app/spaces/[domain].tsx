import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter, Redirect } from "expo-router";
import { ChevronRight, Clock, Layers, Sparkles } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { getDomain, type DomainDefinition } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";

export default function SpaceScreen() {
  const params = useLocalSearchParams<{ domain?: string | string[] }>();
  const raw = Array.isArray(params.domain) ? params.domain[0] : params.domain;
  const domain = getDomain(raw);

  if (!domain) {
    return <Redirect href="/spaces" />;
  }

  return <SpaceDetail domain={domain} />;
}

function SpaceDetail({ domain }: { domain: DomainDefinition }) {
  const router = useRouter();
  const score = useLifeOSStore((state) => state.domains[domain.key]);
  const Icon = domain.icon;

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/spaces");
    }
  };

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          eyebrow="مساحة معزولة • مجال مستقل"
          title={domain.label}
          subtitle={domain.description}
          accentColor={domain.color}
          actionIcon={ChevronRight}
          actionLabel="رجوع"
          onAction={goBack}
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(480)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-5"
          glowColor={domain.color}
          intensity={30}
        >
          <View className="flex-row items-center gap-4">
            <LinearGradient
              colors={domain.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 72,
                height: 72,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: domain.color,
                shadowOpacity: 0.35,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 10 },
              }}
            >
              <Icon size={30} color="#F8FAFC" strokeWidth={1.9} />
            </LinearGradient>
            <View className="flex-1 items-start">
              <AppText variant="micro" color={domain.color}>
                النبض الحالي
              </AppText>
              <View className="flex-row items-end">
                <AppText
                  variant="display"
                  color={domain.color}
                  style={{ fontSize: 48, lineHeight: 54 }}
                >
                  {score.score}
                </AppText>
                <AppText
                  variant="subtitle"
                  color={domain.color}
                  style={{ marginBottom: 7 }}
                >
                  %
                </AppText>
              </View>
              <AppText variant="micro" color={colors.faint}>
                {score.completed}/{score.total || "—"} عناصر مكتملة
              </AppText>
            </View>
          </View>

          <View className="mt-5 h-2 overflow-hidden rounded-full bg-white/5">
            <View
              className="h-full rounded-full"
              style={{
                width: `${score.score}%`,
                backgroundColor: domain.color,
              }}
            />
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(500)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-5"
          glowColor={domain.color}
          intensity={24}
        >
          <View className="flex-row items-center gap-2">
            <View
              className="h-8 w-8 items-center justify-center rounded-xl"
              style={{ backgroundColor: domain.softColor }}
            >
              <Layers size={16} color={domain.color} />
            </View>
            <View className="items-start">
              <AppText variant="micro" color={domain.color}>
                محرك مستقل
              </AppText>
              <AppText variant="heading">هذه المساحة قادمة</AppText>
            </View>
          </View>

          <AppText
            variant="caption"
            color={colors.muted}
            className="mt-3 leading-6"
          >
            في مرحلة لاحقة ستجد هنا محرك {domain.label} الكامل: أهدافه، عاداته،
            جدوله، وخريطته المحلية. لن يختلط بأي مجال آخر؛ فقط نبضه المجمّع سيظهر
            في الديوان.
          </AppText>

          <View className="mt-4 flex-row flex-wrap gap-2">
            {["أهداف محلية", "خريطة محلية", "سجل مستقل", "نبض مجمّع"].map(
              (label) => (
                <View
                  key={label}
                  className="rounded-full border border-white/5 bg-white/[0.035] px-2.5 py-1.5"
                >
                  <AppText variant="micro" color={colors.muted}>
                    {label}
                  </AppText>
                </View>
              ),
            )}
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(180).duration(500)}>
        <GlassCard contentClassName="p-5" intensity={24}>
          <View className="flex-row items-start gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.035]">
              <Clock size={18} color={colors.faint} />
            </View>
            <View className="flex-1 items-start">
              <AppText variant="bodyMedium">الوحدة القادمة</AppText>
              <AppText
                variant="caption"
                color={colors.muted}
                className="mt-1 leading-5"
              >
                نُكمل الآن هيكل التنقل والديوان. بعدها تأتي مساحة المعرفة كمثال
                متخصص، ثم بقية المجالات تباعًا.
              </AppText>
            </View>
          </View>

          <View className="mt-4 flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="العودة إلى المساحات"
              onPress={() => router.replace("/spaces")}
              className="flex-1 overflow-hidden rounded-2xl"
              style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
            >
              <LinearGradient
                colors={[domain.color, colors.sky]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  paddingVertical: 12,
                }}
              >
                <Sparkles size={16} color="#F8FAFC" />
                <AppText variant="bodySemiBold" color="#F8FAFC">
                  العودة إلى المساحات
                </AppText>
              </LinearGradient>
            </Pressable>
          </View>
        </GlassCard>
      </Animated.View>
    </Screen>
  );
}
