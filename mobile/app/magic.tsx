import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Check, LockKeyhole, Plus, Sparkles, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { DOMAINS, DOMAIN_BY_KEY, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { IconButton } from "@/components/ui/icon-button";

const POINT_OPTIONS = [5, 10, 15] as const;

export default function MagicScreen() {
  const router = useRouter();
  const [selectedDomain, setSelectedDomain] = useState<DomainKey>("knowledge");
  const [points, setPoints] = useState<(typeof POINT_OPTIONS)[number]>(10);
  const [logged, setLogged] = useState(false);
  const logProgress = useLifeOSStore((state) => state.logProgress);
  const domainScore = useLifeOSStore((state) => state.domains[selectedDomain]);
  const domain = DOMAIN_BY_KEY[selectedDomain];
  const DomainIcon = domain.icon;

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const submit = () => {
    logProgress(selectedDomain, points);
    setLogged(true);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <Screen withTabBar={false}>
      <View className="flex-row items-center justify-between pb-2">
        <View className="items-start">
          <AppText variant="micro" color={colors.emeraldLight}>
            إضافة سريعة
          </AppText>
          <AppText variant="title" style={{ fontSize: 26 }}>
            الزر السحري
          </AppText>
        </View>
        <IconButton
          icon={X}
          label="إغلاق"
          onPress={close}
          color={colors.muted}
        />
      </View>

      <View className="items-center py-6">
        <View className="absolute top-2 h-28 w-28 rounded-full bg-emerald-400/10" />
        <LinearGradient
          colors={[colors.emerald, "#34D399", colors.sky]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: colors.emerald,
            shadowOpacity: 0.45,
            shadowRadius: 26,
            shadowOffset: { width: 0, height: 12 },
            elevation: 12,
          }}
        >
          <Plus size={40} color="#03130E" strokeWidth={2.4} />
        </LinearGradient>
        <AppText variant="heading" className="mt-4">
          أضف نبضة صغيرة
        </AppText>
        <AppText
          variant="caption"
          color={colors.muted}
          className="mt-1 text-center"
        >
          لحظة واحدة كافية لتحريك توازنك، وسيقرأها الديوان فورًا.
        </AppText>
      </View>

      <GlassCard className="mb-4" contentClassName="p-5">
        <View className="flex-row items-center justify-between">
          <View className="items-start">
            <AppText variant="micro" color={colors.sky}>
              اختر المجال
            </AppText>
            <AppText variant="heading" className="mt-1">
              أين تضع أثرك؟
            </AppText>
          </View>
          <View
            className="h-10 w-10 items-center justify-center rounded-2xl"
            style={{ backgroundColor: domain.softColor }}
          >
            <DomainIcon size={19} color={domain.color} />
          </View>
        </View>

        <View className="mt-4 flex-row flex-wrap justify-between gap-y-2">
          {DOMAINS.map((item) => {
            const ItemIcon = item.icon;
            const selected = item.key === selectedDomain;

            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityLabel={`اختيار ${item.label}`}
                accessibilityState={{ selected }}
                onPress={() => {
                  setSelectedDomain(item.key);
                  setLogged(false);
                }}
                className="flex-row items-center gap-2 rounded-2xl border px-3 py-2.5"
                style={{
                  width: "48.5%",
                  borderColor: selected ? item.color : "rgba(255,255,255,0.06)",
                  backgroundColor: selected
                    ? item.softColor
                    : "rgba(255,255,255,0.025)",
                }}
              >
                <ItemIcon
                  size={15}
                  color={selected ? item.color : colors.faint}
                />
                <AppText
                  variant="bodyMedium"
                  color={selected ? item.color : colors.muted}
                  style={{ fontSize: 13 }}
                >
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </GlassCard>

      <GlassCard
        className="mb-4"
        contentClassName="p-5"
        glowColor={domain.color}
      >
        <View className="flex-row items-center justify-between">
          <View className="items-start">
            <AppText variant="micro" color={domain.color}>
              مقدار النبضة
            </AppText>
            <AppText variant="heading" className="mt-1">
              +{points} نقطة
            </AppText>
          </View>
          <AppText variant="micro" color={colors.faint}>
            النبض الحالي {domainScore.score}%
          </AppText>
        </View>

        <View className="mt-4 flex-row gap-2">
          {POINT_OPTIONS.map((option) => {
            const selected = option === points;
            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityLabel={`اختيار ${option} نقاط`}
                accessibilityState={{ selected }}
                onPress={() => {
                  setPoints(option);
                  setLogged(false);
                }}
                className="flex-1 items-center rounded-2xl border py-2.5"
                style={{
                  borderColor: selected
                    ? domain.color
                    : "rgba(255,255,255,0.07)",
                  backgroundColor: selected
                    ? domain.softColor
                    : "rgba(255,255,255,0.025)",
                }}
              >
                <AppText
                  variant="bodySemiBold"
                  color={selected ? domain.color : colors.muted}
                >
                  +{option}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`تسجيل ${points} نقاط في ${domain.label}`}
          disabled={logged}
          onPress={submit}
          className="mt-4 overflow-hidden rounded-2xl"
          style={({ pressed }) => ({
            opacity: logged ? 0.55 : pressed ? 0.78 : 1,
          })}
        >
          <LinearGradient
            colors={
              logged
                ? [colors.emeraldDeep, "#0F766E"]
                : [colors.emerald, colors.sky]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              paddingVertical: 14,
            }}
          >
            {logged ? (
              <Check size={18} color="#F8FAFC" strokeWidth={2.6} />
            ) : (
              <Sparkles size={18} color="#03130E" />
            )}
            <AppText
              variant="bodySemiBold"
              color={logged ? "#F8FAFC" : "#03130E"}
            >
              {logged
                ? `أُضيفت النبضة إلى ${domain.label}`
                : `سجّل +${points} في ${domain.label}`}
            </AppText>
          </LinearGradient>
        </Pressable>

        {logged ? (
          <Animated.View entering={FadeInUp.duration(300)}>
            <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5">
              <AppText variant="micro" color={colors.emeraldLight}>
                أصبح نبض {domain.label} {domainScore.score}%
              </AppText>
              <Pressable
                accessibilityRole="button"
                onPress={() => setLogged(false)}
                hitSlop={8}
              >
                <AppText variant="micro" color={colors.text}>
                  إضافة أخرى
                </AppText>
              </Pressable>
            </View>
          </Animated.View>
        ) : null}
      </GlassCard>

      <Animated.View entering={FadeInDown.delay(120).duration(420)}>
        <View className="flex-row items-start gap-2 px-1">
          <LockKeyhole size={14} color={colors.faint} />
          <AppText
            variant="micro"
            color={colors.faint}
            className="flex-1 leading-5"
          >
            هذه النبضة تُحفظ محليًا على جهازك، وتظهر فورًا في رادار الديوان. لا
            تُرسل إلى أي خدمة خارجية.
          </AppText>
        </View>
      </Animated.View>
    </Screen>
  );
}
