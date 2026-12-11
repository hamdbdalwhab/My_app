import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { DOMAIN_BY_KEY, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { toDateKey } from "@/lib/date";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { Sheet } from "@/components/ui/sheet";
import {
  ChoiceChips,
  DateStrip,
  DomainPicker,
  FormLabel,
} from "@/components/planner/form-parts";

const DURATIONS = [
  { key: "15", label: "١٥ د" },
  { key: "30", label: "٣٠ د" },
  { key: "60", label: "ساعة" },
  { key: "90", label: "٩٠ د" },
  { key: "120", label: "ساعتان" },
] as const;

type AppointmentFormProps = {
  visible: boolean;
  onClose: () => void;
  initialDomain?: DomainKey;
  initialDate?: string;
};

export function AppointmentForm({
  visible,
  onClose,
  initialDomain = "spirituality",
  initialDate,
}: AppointmentFormProps) {
  const addAppointment = useLifeOSStore((state) => state.addAppointment);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [domain, setDomain] = useState<DomainKey>(initialDomain);
  const [date, setDate] = useState(initialDate ?? toDateKey(new Date()));
  const [startTime, setStartTime] = useState("09:00");
  const [duration, setDuration] = useState<(typeof DURATIONS)[number]["key"]>("30");

  useEffect(() => {
    if (!visible) {
      return;
    }
    setDomain(initialDomain);
    setDate(initialDate ?? toDateKey(new Date()));
  }, [initialDate, initialDomain, visible]);

  const accent = DOMAIN_BY_KEY[domain].color;
  const timeValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime.trim());

  const reset = () => {
    setTitle("");
    setLocation("");
    setNotes("");
    setStartTime("09:00");
    setDuration("30");
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = () => {
    if (!title.trim() || !timeValid) {
      return;
    }

    addAppointment({
      title: title.trim(),
      domain,
      date,
      startTime: startTime.trim(),
      durationMinutes: Number(duration),
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    close();
  };

  return (
    <Sheet
      visible={visible}
      onClose={close}
      title="موعد جديد"
      subtitle="احجز وقتًا واضحًا، ولا تتركه للذاكرة"
      accentColor={accent}
    >
      <View>
        <FormLabel color={accent}>عنوان الموعد</FormLabel>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="مثال: جلسة مراجعة أسبوعية"
          placeholderTextColor={colors.faint}
          className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
          style={{ writingDirection: "rtl" }}
          autoFocus
        />
      </View>

      <View>
        <FormLabel>المساحة</FormLabel>
        <DomainPicker value={domain} onChange={setDomain} accentColor={accent} />
      </View>

      <View>
        <FormLabel>اليوم</FormLabel>
        <DateStrip value={date} onChange={setDate} accentColor={accent} />
      </View>

      <View className="flex-row gap-2">
        <View className="flex-1">
          <FormLabel>وقت البداية</FormLabel>
          <TextInput
            value={startTime}
            onChangeText={setStartTime}
            placeholder="09:00"
            placeholderTextColor={colors.faint}
            className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[14px] text-ink"
            style={{ writingDirection: "rtl" }}
          />
          {!timeValid ? (
            <AppText variant="micro" color={colors.rose} className="mt-1">
              استخدم صيغة ٢٤ ساعة مثل 09:30
            </AppText>
          ) : null}
        </View>
        <View className="flex-1">
          <FormLabel>المدة</FormLabel>
          <View className="mt-2 flex-row flex-wrap gap-1.5">
            {DURATIONS.map((option) => {
              const selected = option.key === duration;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setDuration(option.key)}
                  className="rounded-lg border px-2 py-1.5"
                  style={{
                    borderColor: selected
                      ? accent
                      : "rgba(255,255,255,0.07)",
                    backgroundColor: selected
                      ? `${accent}18`
                      : "rgba(255,255,255,0.022)",
                  }}
                >
                  <AppText
                    variant="micro"
                    color={selected ? accent : colors.muted}
                    style={{ fontSize: 8.5 }}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View>
        <FormLabel>المكان (اختياري)</FormLabel>
        <TextInput
          value={location}
          onChangeText={setLocation}
          placeholder="البيت، العمل، اتصال..."
          placeholderTextColor={colors.faint}
          className="mt-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[13px] text-ink"
          style={{ writingDirection: "rtl" }}
        />
      </View>

      <View>
        <FormLabel>ملاحظات (اختياري)</FormLabel>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="ماذا تحتاج قبل هذا الموعد؟"
          placeholderTextColor={colors.faint}
          multiline
          className="mt-2 min-h-[64px] rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-right font-body text-[13px] text-ink"
          style={{ writingDirection: "rtl", textAlignVertical: "top" }}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="إضافة الموعد"
        disabled={!title.trim() || !timeValid}
        onPress={submit}
        className="items-center rounded-2xl py-3.5"
        style={({ pressed }) => ({
          opacity: !title.trim() || !timeValid ? 0.45 : pressed ? 0.75 : 1,
          backgroundColor: accent,
        })}
      >
        <AppText variant="bodySemiBold" color="#04140F">
          أضف الموعد
        </AppText>
      </Pressable>
    </Sheet>
  );
}