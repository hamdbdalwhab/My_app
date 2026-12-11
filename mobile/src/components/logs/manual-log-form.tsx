import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import type { DomainDefinition } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { addDays, toDateKey } from "@/lib/date";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { Sheet } from "@/components/ui/sheet";

type ManualLogFormProps = {
  visible: boolean;
  onClose: () => void;
  domain: DomainDefinition;
};

export function ManualLogForm({
  visible,
  onClose,
  domain,
}: ManualLogFormProps) {
  const addManualLog = useLifeOSStore((state) => state.addManualLog);
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("1");
  const [unit, setUnit] = useState("مرة");
  const [note, setNote] = useState("");
  const [dayOffset, setDayOffset] = useState(0);

  const reset = () => {
    setTitle("");
    setValue("1");
    setUnit("مرة");
    setNote("");
    setDayOffset(0);
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = () => {
    if (!title.trim()) {
      return;
    }

    addManualLog({
      domain: domain.key,
      title: title.trim(),
      value: Math.max(1, Number(value) || 1),
      unit: unit.trim() || "مرة",
      date: toDateKey(addDays(new Date(), -dayOffset)),
      note: note.trim() || undefined,
    });

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    close();
  };

  return (
    <Sheet
      visible={visible}
      onClose={close}
      title={`سجل يدوي · ${domain.label}`}
      subtitle="سجّل ما فعلته حتى لو لم يكن ضمن القائمة"
      accentColor={domain.color}
    >
      <View>
        <AppText variant="micro" color={domain.color}>
          ماذا أنجزت؟
        </AppText>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="مثال: قرأت ٢٠ صفحة"
          placeholderTextColor={colors.faint}
          className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
          style={{ writingDirection: "rtl" }}
          autoFocus
        />
      </View>

      <View className="flex-row gap-2">
        <View className="flex-1">
          <AppText variant="micro" color={colors.faint}>
            المقدار
          </AppText>
          <TextInput
            value={value}
            onChangeText={(next) =>
              setValue(next.replace(/[^\d]/g, "").slice(0, 7))
            }
            keyboardType="number-pad"
            className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
            style={{ writingDirection: "rtl" }}
          />
        </View>
        <View className="flex-1">
          <AppText variant="micro" color={colors.faint}>
            الوحدة
          </AppText>
          <TextInput
            value={unit}
            onChangeText={setUnit}
            placeholder="صفحة، دقيقة، مرة..."
            placeholderTextColor={colors.faint}
            className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
            style={{ writingDirection: "rtl" }}
          />
        </View>
      </View>

      <View>
        <AppText variant="micro" color={colors.faint}>
          متى؟
        </AppText>
        <View className="mt-2 flex-row gap-2">
          {[
            { offset: 0, label: "اليوم" },
            { offset: 1, label: "أمس" },
          ].map((option) => {
            const selected = dayOffset === option.offset;
            return (
              <Pressable
                key={option.offset}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setDayOffset(option.offset)}
                className="flex-1 items-center rounded-2xl border py-2.5"
                style={{
                  borderColor: selected
                    ? domain.color
                    : "rgba(255,255,255,0.08)",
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

      <View>
        <AppText variant="micro" color={colors.faint}>
          ملاحظة (اختياري)
        </AppText>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="ما الذي تعلمته أو تشعر به؟"
          placeholderTextColor={colors.faint}
          multiline
          className="mt-2 min-h-[70px] rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[13px] text-ink"
          style={{ writingDirection: "rtl", textAlignVertical: "top" }}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="حفظ السجل"
        disabled={!title.trim()}
        onPress={submit}
        className="items-center rounded-2xl py-3.5"
        style={({ pressed }) => ({
          opacity: !title.trim() ? 0.45 : pressed ? 0.75 : 1,
          backgroundColor: domain.color,
        })}
      >
        <AppText variant="bodySemiBold" color="#04140F">
          احفظ السجل
        </AppText>
      </Pressable>
    </Sheet>
  );
}