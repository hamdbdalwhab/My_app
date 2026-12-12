import { LinearGradient } from "expo-linear-gradient";
import {
  Bell,
  Bot,
  ChevronLeft,
  Download,
  Info,
  Moon,
  ShieldCheck,
  Trash2,
  type LucideIcon,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { DOMAINS } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { notify } from "@/lib/confirm";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { AchievementsCard } from "@/components/achievements/achievements-card";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { Sheet } from "@/components/ui/sheet";

const SETTINGS: ReadonlyArray<{
  icon: LucideIcon;
  label: string;
  hint: string;
}> = [
  { icon: ShieldCheck, label: "الخصوصية والبيانات", hint: "محلية أولًا" },
  { icon: Download, label: "تصدير بياناتي", hint: "نسخة كاملة" },
  { icon: Bell, label: "الإشعارات", hint: "بإيقاعك" },
  { icon: Moon, label: "المظهر", hint: "فضاء داكن" },
  { icon: Info, label: "عن حياة", hint: "0.1.0" },
];

export default function ProfileScreen() {
  const domains = useLifeOSStore((state) => state.domains);
  const resetToEmpty = useLifeOSStore((state) => state.resetToEmpty);
  const [resetVisible, setResetVisible] = useState(false);

  const showSoon = (label: string) => {
    notify(label, "هذه المساحة ستُفعّل في مرحلة قادمة من الرحلة.");
  };

  const confirmReset = () => {
    setResetVisible(true);
  };

  const handleReset = () => {
    resetToEmpty();
    setResetVisible(false);
  };

  return (
    <Screen
      header={
        <ScreenHeader
          eyebrow="حياة • مساحتك الخاصة"
          title="الملف"
          subtitle="إعداداتك، وبياناتك، والذكاء الاصطناعي الذي لا يعمل إلا بإذنك."
          accentColor={colors.purple}
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(500)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-5"
          glowColor={colors.purple}
          intensity={26}
        >
          <View className="flex-row items-center gap-4">
            <LinearGradient
              colors={[colors.purple, colors.sky]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 66,
                height: 66,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AppText variant="title" color="#F8FAFC" style={{ fontSize: 28 }}>
                ح
              </AppText>
            </LinearGradient>
            <View className="flex-1 items-start">
              <AppText variant="title" style={{ fontSize: 24 }}>
                مساحتك الشخصية
              </AppText>
              <AppText variant="caption" color={colors.muted} className="mt-1">
                رحلة واحدة، لا تطاردك فيها الأرقام.
              </AppText>
            </View>
          </View>

          <View className="mt-5 flex-row items-stretch border-t border-white/5 pt-4">
            <ProfileStat label="مجالات" value={`${DOMAINS.length}`} />
            <View className="w-px bg-white/5" />
            <ProfileStat
              label="نبض اليوم"
              value={`${Math.round(
                Object.values(domains).reduce(
                  (sum, domain) => sum + domain.score,
                  0,
                ) / DOMAINS.length,
              )}%`}
            />
            <View className="w-px bg-white/5" />
            <ProfileStat label="البيانات" value="محلية" />
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(520)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-5"
          glowColor={colors.emerald}
          intensity={26}
        >
          <View className="flex-row items-start gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10">
              <Bot size={21} color={colors.emeraldLight} />
            </View>
            <View className="flex-1 items-start">
              <View className="flex-row items-center gap-2">
                <AppText variant="heading">مساعد حياة</AppText>
                <View className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5">
                  <AppText variant="micro" color={colors.amber}>
                    مؤجل
                  </AppText>
                </View>
              </View>
              <AppText
                variant="caption"
                color={colors.muted}
                className="mt-1 leading-5"
              >
                سيعمل الذكاء الاصطناعي لاحقًا بإذن صريح، ومصادر معلنة، وسجل تدقيق
                كامل. لا يقرر عنك، ولا يتحرك بلا موافقتك.
              </AppText>
            </View>
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(150).duration(520)}>
        <AchievementsCard />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(220).duration(520)}>
        <GlassCard
          className="mb-5"
          contentClassName="p-4"
          glowColor={colors.rose}
          intensity={22}
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 items-start">
              <AppText variant="micro" color={colors.rose}>
                مساحة البيانات
              </AppText>
              <AppText variant="heading" className="mt-0.5">
                ابدأ من جديد
              </AppText>
              <AppText
                variant="caption"
                color={colors.muted}
                className="mt-1 leading-5"
              >
                امسح البيانات التجريبية أو القديمة وابدأ نظامك الحقيقي من صفحة
                بيضاء.
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="مسح كل البيانات"
              onPress={confirmReset}
              className="h-11 w-11 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10"
              style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
            >
              <Trash2 size={18} color={colors.rose} />
            </Pressable>
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(260).duration(520)}>
        <GlassCard
          contentClassName="p-2"
          glowColor={colors.purple}
          intensity={22}
        >
          {SETTINGS.map((setting, index) => (
            <View key={setting.label}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={setting.label}
                onPress={() => showSoon(setting.label)}
                className="flex-row items-center justify-between rounded-2xl px-3 py-3.5"
                style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
              >
                <View className="flex-row items-center gap-3">
                  <View className="h-9 w-9 items-center justify-center rounded-xl border border-white/5 bg-white/[0.035]">
                    <setting.icon size={17} color={colors.muted} />
                  </View>
                  <View className="items-start">
                    <AppText variant="bodyMedium">{setting.label}</AppText>
                    <AppText
                      variant="micro"
                      color={colors.faint}
                      className="mt-0.5"
                    >
                      {setting.hint}
                    </AppText>
                  </View>
                </View>
                <ChevronLeft size={16} color={colors.faint} />
              </Pressable>
              {index < SETTINGS.length - 1 ? (
                <View className="mx-3 h-px bg-white/5" />
              ) : null}
            </View>
          ))}
        </GlassCard>
      </Animated.View>

      <View className="mt-5 items-center gap-1">
        <AppText variant="micro" color={colors.faint}>
          حياة واحدة. منظومة واحدة. ورحلة متصلة.
        </AppText>
        <AppText variant="micro" color={colors.faint}>
          الإصدار المؤسس • 0.1.0
        </AppText>
      </View>

      <Sheet
        visible={resetVisible}
        onClose={() => setResetVisible(false)}
        title="بدء صفحة جديدة"
        subtitle="قرار لا رجعة فيه، خذه بوعي"
        accentColor={colors.rose}
      >
        <AppText
          variant="caption"
          color={colors.muted}
          className="leading-6"
        >
          سيتم حذف كل التسجيلات والمهام والمواعيد والأهداف من هذا الجهاز. ستعود
          إلى صفحة بيضاء، لكنك ستبدأ نظامك الحقيقي بلا بيانات تجريبية. لا يمكن
          التراجع عن هذه الخطوة.
        </AppText>

        <View className="mt-1 gap-2.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="تأكيد مسح كل البيانات"
            onPress={handleReset}
            className="items-center rounded-2xl border border-rose-400/25 bg-rose-400/15 py-3.5"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <AppText variant="bodySemiBold" color={colors.rose}>
              امسح بياناتي وابدأ من جديد
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إلغاء مسح البيانات"
            onPress={() => setResetVisible(false)}
            className="items-center rounded-2xl border border-white/[0.07] bg-white/[0.025] py-3.5"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <AppText variant="bodyMedium" color={colors.muted}>
              احتفظ ببياناتي
            </AppText>
          </Pressable>
        </View>
      </Sheet>
    </Screen>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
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
