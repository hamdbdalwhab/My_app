import * as Haptics from "expo-haptics";
import { Target } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";

import type { DomainDefinition } from "@/constants/domains";
import { getDomainPractices } from "@/constants/practices";
import { colors } from "@/constants/theme";
import { addDays, toDateKey } from "@/lib/date";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { Sheet } from "@/components/ui/sheet";

const DATE_OPTIONS = [
  { key: "none", label: "بلا موعد" },
  { key: "30", label: "٣٠ يومًا" },
  { key: "60", label: "٦٠ يومًا" },
  { key: "90", label: "٩٠ يومًا" },
] as const;

type DateOption = (typeof DATE_OPTIONS)[number]["key"];

type GoalFormProps = {
  visible: boolean;
  onClose: () => void;
  domain: DomainDefinition;
};

export function GoalForm({ visible, onClose, domain }: GoalFormProps) {
  const addGoal = useLifeOSStore((state) => state.addGoal);
  const practices = getDomainPractices(domain.key);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [measure, setMeasure] = useState<"practice" | "manual">("practice");
  const [practiceId, setPracticeId] = useState(practices[0]?.id ?? "");
  const [target, setTarget] = useState("");
  const [dateOption, setDateOption] = useState<DateOption>("30");
  const selectedPractice = practices.find((practice) => practice.id === practiceId);

  const reset = () => {
    setTitle("");
    setDescription("");
    setMeasure("practice");
    setPracticeId(practices[0]?.id ?? "");
    setTarget("");
    setDateOption("30");
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = () => {
    if (!title.trim()) {
      return;
    }

    const targetValue = Number(target);
    const metric =
      measure === "practice" && selectedPractice
        ? {
            type: "practice" as const,
            practiceId: selectedPractice.id,
            target:
              Number.isFinite(targetValue) && targetValue > 0
                ? targetValue
                : selectedPractice.target,
          }
        : { type: "manual" as const };

    const targetDate =
      dateOption === "none"
        ? undefined
        : toDateKey(addDays(new Date(), Number(dateOption)));

    addGoal({
      domain: domain.key,
      title: title.trim(),
      description: description.trim() || undefined,
      targetDate,
      metric,
    });

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    close();
  };

  return (
    <Sheet
      visible={visible}
      onClose={close}
      title={`هدف في ${domain.label}`}
      subtitle="اجعل الهدف واضحًا وقابلًا للقياس"
      accentColor={domain.color}
    >
      <View>
        <AppText variant="micro" color={domain.color}>
          اسم الهدف
        </AppText>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="مثال: ختم جزء من القرآن"
          placeholderTextColor={colors.faint}
          className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
          style={{ writingDirection: "rtl" }}
          autoFocus
        />
      </View>

      <View>
        <AppText variant="micro" color={colors.faint}>
          وصف مختصر (اختياري)
        </AppText>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="لماذا هذا الهدف مهم الآن؟"
          placeholderTextColor={colors.faint}
          className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[13px] text-ink"
          style={{ writingDirection: "rtl" }}
        />
      </View>

      <View>
        <AppText variant="micro" color={colors.faint}>
          طريقة القياس
        </AppText>
        <View className="mt-2 flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: measure === "practice" }}
            onPress={() => setMeasure("practice")}
            className="flex-1 rounded-2xl border px-3 py-3"
            style={{
              borderColor:
                measure === "practice" ? domain.color : "rgba(255,255,255,0.08)",
              backgroundColor:
                measure === "practice" ? domain.softColor : "rgba(255,255,255,0.025)",
            }}
          >
            <AppText
              variant="bodyMedium"
              color={measure === "practice" ? domain.color : colors.muted}
              style={{ fontSize: 12 }}
            >
              مرتبط بممارسة
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: measure === "manual" }}
            onPress={() => setMeasure("manual")}
            className="flex-1 rounded-2xl border px-3 py-3"
            style={{
              borderColor:
                measure === "manual" ? domain.color : "rgba(255,255,255,0.08)",
              backgroundColor:
                measure === "manual" ? domain.softColor : "rgba(255,255,255,0.025)",
            }}
          >
            <AppText
              variant="bodyMedium"
              color={measure === "manual" ? domain.color : colors.muted}
              style={{ fontSize: 12 }}
            >
              تقدم يدوي
            </AppText>
          </Pressable>
        </View>
      </View>

      {measure === "practice" ? (
        <>
          <View>
            <AppText variant="micro" color={colors.faint}>
              الممارسة المرتبطة
            </AppText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6, paddingTop: 8 }}
            >
              {practices.map((practice) => {
                const selected = practice.id === practiceId;
                return (
                  <Pressable
                    key={practice.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setPracticeId(practice.id);
                      setTarget("");
                    }}
                    className="rounded-full border px-3 py-2"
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
                      variant="micro"
                      color={selected ? domain.color : colors.muted}
                      style={{ fontSize: 9.5 }}
                    >
                      {practice.title}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View>
            <AppText variant="micro" color={colors.faint}>
              الهدف الكلي {selectedPractice ? `(${selectedPractice.unit})` : ""}
            </AppText>
            <TextInput
              value={target}
              onChangeText={(value) =>
                setTarget(value.replace(/[^\d]/g, "").slice(0, 8))
              }
              placeholder={
                selectedPractice
                  ? `مثال: ${selectedPractice.target * 30}`
                  : "عدد الوحدات"
              }
              placeholderTextColor={colors.faint}
              keyboardType="number-pad"
              className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
              style={{ writingDirection: "rtl" }}
            />
            <AppText variant="micro" color={colors.faint} className="mt-1.5">
              يُحسب تلقائيًا من تسجيلاتك اليومية بعد إنشاء الهدف.
            </AppText>
          </View>
        </>
      ) : (
        <View className="rounded-2xl border border-white/[0.06] bg-white/[0.022] p-3.5">
          <View className="flex-row items-start gap-2">
            <Target size={16} color={domain.color} />
            <AppText variant="caption" color={colors.muted} className="flex-1">
              الهدف اليدوي مناسب للأشياء التي لا تُقاس بممارسة يومية. ستحدّث
              نسبته بنفسك من بطاقة الهدف.
            </AppText>
          </View>
        </View>
      )}

      <View>
        <AppText variant="micro" color={colors.faint}>
          الموعد المستهدف
        </AppText>
        <View className="mt-2 flex-row flex-wrap gap-2">
          {DATE_OPTIONS.map((option) => {
            const selected = option.key === dateOption;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setDateOption(option.key)}
                className="rounded-full border px-3 py-2"
                style={{
                  borderColor: selected ? domain.color : "rgba(255,255,255,0.07)",
                  backgroundColor: selected
                    ? domain.softColor
                    : "rgba(255,255,255,0.025)",
                }}
              >
                <AppText
                  variant="micro"
                  color={selected ? domain.color : colors.muted}
                >
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="إنشاء الهدف"
        disabled={!title.trim()}
        onPress={submit}
        className="mt-1 items-center rounded-2xl py-3.5"
        style={({ pressed }) => ({
          opacity: !title.trim() ? 0.45 : pressed ? 0.75 : 1,
          backgroundColor: domain.color,
        })}
      >
        <AppText variant="bodySemiBold" color="#04140F">
          أنشئ الهدف
        </AppText>
      </Pressable>
    </Sheet>
  );
}