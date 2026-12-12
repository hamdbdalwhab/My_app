import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  CalendarClock,
  Check,
  ChevronLeft,
  LockKeyhole,
  Plus,
  Sparkles,
  X,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { DOMAIN_BY_KEY, DOMAINS, type DomainKey } from "@/constants/domains";
import { getDomainPractices } from "@/constants/practices";
import { colors } from "@/constants/theme";
import { toDateKey } from "@/lib/date";
import { formatPercent } from "@/lib/format";
import {
  calculateDomainDayScore,
  getPracticeEntryKey,
  isPracticeComplete,
  isPracticeDue,
} from "@/lib/practices";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { IconButton } from "@/components/ui/icon-button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ManualLogForm } from "@/components/logs/manual-log-form";

export default function MagicScreen() {
  const router = useRouter();
  const today = toDateKey(new Date());
  const [selectedDomain, setSelectedDomain] = useState<DomainKey>("spirituality");
  const [manualLogVisible, setManualLogVisible] = useState(false);
  const entries = useLifeOSStore((state) => state.practiceEntries);
  const manualLogs = useLifeOSStore((state) => state.manualLogs);
  const togglePractice = useLifeOSStore((state) => state.togglePractice);
  const setPrayerStatus = useLifeOSStore((state) => state.setPrayerStatus);
  const clearPractice = useLifeOSStore((state) => state.clearPractice);
  const domain = DOMAIN_BY_KEY[selectedDomain];
  const DomainIcon = domain.icon;

  const practices = useMemo(() => {
    const due = getDomainPractices(selectedDomain).filter((practice) =>
      isPracticeDue(practice, today),
    );
    const required = due.filter((practice) => practice.required);
    const optional = due.filter((practice) => !practice.required);
    return [...required, ...optional];
  }, [selectedDomain, today]);

  const progress = useMemo(
    () =>
      calculateDomainDayScore(
        selectedDomain,
        entries,
        today,
        manualLogs,
      ),
    [entries, manualLogs, selectedDomain, today],
  );
  const completed = progress.completed;
  const total = progress.total;

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const quickToggle = (practiceId: string) => {
    const practice = practices.find((item) => item.id === practiceId);
    if (!practice) {
      return;
    }

    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const entry = entries[getPracticeEntryKey(today, practice.id)];
    const complete = isPracticeComplete(practice, entry);

    if (complete) {
      clearPractice(practice.id);
      return;
    }

    if (practice.kind === "prayer") {
      setPrayerStatus(practice.id, "on_time");
    } else {
      togglePractice(practice.id);
    }
  };

  const goToPlan = (mode: "task" | "appointment") => {
    router.replace(`/plan?new=${mode}&domain=${selectedDomain}`);
  };

  return (
    <Screen withTabBar={false}>
      <View className="flex-row items-center justify-between pb-2">
        <View className="items-start">
          <AppText variant="micro" color={colors.emeraldLight}>
            إضافة سريعة
          </AppText>
          <AppText variant="title" style={{ fontSize: 26 }}>
            ماذا ستفعل الآن؟
          </AppText>
        </View>
        <IconButton
          icon={X}
          label="إغلاق"
          onPress={close}
          color={colors.muted}
        />
      </View>

      <View className="items-center py-5">
        <View className="absolute top-1 h-28 w-28 rounded-full bg-emerald-400/10" />
        <LinearGradient
          colors={[colors.emerald, "#34D399", colors.sky]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            alignItems: "center",
            justifyContent: "center",
            shadowColor: colors.emerald,
            shadowOpacity: 0.45,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 12 },
            elevation: 12,
          }}
        >
          <Plus size={36} color="#03130E" strokeWidth={2.4} />
        </LinearGradient>
        <AppText variant="heading" className="mt-4">
          أضف أثرًا حقيقيًا
        </AppText>
        <AppText
          variant="caption"
          color={colors.muted}
          className="mt-1 text-center"
        >
          اختر ممارسة من يومك، أو أضف سجلًا يدويًا. كل شيء يُحسب ويظهر في تقاريرك.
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
                onPress={() => setSelectedDomain(item.key)}
                className="flex-row items-center justify-center gap-1 rounded-2xl border px-1.5 py-2.5"
                style={{
                  width: "31.8%",
                  borderColor: selected ? item.color : "rgba(255,255,255,0.06)",
                  backgroundColor: selected
                    ? item.softColor
                    : "rgba(255,255,255,0.025)",
                }}
              >
                <ItemIcon
                  size={12}
                  color={selected ? item.color : colors.faint}
                />
                <AppText
                  variant="bodyMedium"
                  color={selected ? item.color : colors.muted}
                  style={{ fontSize: 9.5 }}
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
              ممارسات اليوم
            </AppText>
            <AppText variant="heading" className="mt-1">
              {completed}/{total} مكتمل
            </AppText>
          </View>
          <AppText variant="micro" color={colors.faint}>
            النبض {formatPercent(progress.score)}
          </AppText>
        </View>

        <ProgressBar
          value={total > 0 ? (completed / total) * 100 : 0}
          color={domain.color}
          className="mt-3"
        />

        <View className="mt-3 gap-1.5">
          {practices.slice(0, 8).map((practice) => {
            const entry = entries[getPracticeEntryKey(today, practice.id)];
            const complete = isPracticeComplete(practice, entry);
            return (
              <Pressable
                key={practice.id}
                accessibilityRole="button"
                accessibilityLabel={practice.title}
                accessibilityState={{ checked: complete }}
                onPress={() => quickToggle(practice.id)}
                className="flex-row items-center justify-between rounded-xl border px-3 py-2.5"
                style={{
                  borderColor: complete
                    ? `${domain.color}44`
                    : "rgba(255,255,255,0.055)",
                  backgroundColor: complete
                    ? `${domain.color}10`
                    : "rgba(255,255,255,0.022)",
                }}
              >
                <View className="flex-1 items-start">
                  <AppText
                    variant="bodyMedium"
                    color={complete ? domain.color : colors.text}
                    style={{ fontSize: 12.5 }}
                  >
                    {practice.title}
                  </AppText>
                  <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                    {practice.category} · {practice.target} {practice.unit}
                    {practice.required ? "" : " · سنة"}
                  </AppText>
                </View>
                <View
                  className="h-6 w-6 items-center justify-center rounded-lg border"
                  style={{
                    borderColor: complete
                      ? `${domain.color}77`
                      : "rgba(255,255,255,0.12)",
                    backgroundColor: complete
                      ? `${domain.color}18`
                      : "transparent",
                  }}
                >
                  {complete ? (
                    <Check size={13} color={domain.color} strokeWidth={2.8} />
                  ) : (
                    <Plus size={12} color={colors.faint} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {practices.length > 8 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="فتح المساحة"
            onPress={() => router.replace(`/spaces/${selectedDomain}`)}
            className="mt-3 flex-row items-center justify-center gap-1.5 rounded-xl border border-white/[0.07] py-2.5"
            style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
          >
            <AppText variant="micro" color={colors.muted}>
              عرض كل الممارسات في مساحة {domain.label}
            </AppText>
            <ChevronLeft size={11} color={colors.muted} />
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إضافة سجل يدوي"
          onPress={() => setManualLogVisible(true)}
          className="mt-3 flex-row items-center justify-center gap-1.5 rounded-xl py-3"
          style={{ backgroundColor: domain.color }}
        >
          <Sparkles size={15} color="#04140F" />
          <AppText variant="bodySemiBold" color="#04140F" style={{ fontSize: 12.5 }}>
            سجّل إنجازًا مخصصًا
          </AppText>
        </Pressable>
      </GlassCard>

      <View className="mb-4 flex-row gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إضافة مهمة"
          onPress={() => goToPlan("task")}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-sky-400/15 bg-sky-400/10 py-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <Check size={15} color={colors.sky} />
          <AppText variant="micro" color={colors.sky}>
            مهمة
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إضافة موعد"
          onPress={() => goToPlan("appointment")}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-purple-400/15 bg-purple-400/10 py-3"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <CalendarClock size={15} color={colors.purple} />
          <AppText variant="micro" color={colors.purple}>
            موعد
          </AppText>
        </Pressable>
      </View>

      <Animated.View entering={FadeInDown.delay(120).duration(420)}>
        <View className="flex-row items-start gap-2 px-1">
          <LockKeyhole size={14} color={colors.faint} />
          <AppText
            variant="micro"
            color={colors.faint}
            className="flex-1 leading-5"
          >
            تُحفظ تسجيلاتك محليًا على جهازك، وتظهر فورًا في نبض الديوان والتقارير.
            لا تُرسل إلى أي خدمة خارجية.
          </AppText>
        </View>
      </Animated.View>

      <ManualLogForm
        visible={manualLogVisible}
        onClose={() => setManualLogVisible(false)}
        domain={domain}
      />
    </Screen>
  );
}