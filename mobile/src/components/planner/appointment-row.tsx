import { CalendarClock, MapPin, Trash2 } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { DOMAIN_BY_KEY } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { formatArabicShortDate, fromDateKey, toDateKey } from "@/lib/date";
import type { Appointment } from "@/types/life";
import { AppText } from "@/components/ui/app-text";

function dateLabel(date: string): string {
  const today = toDateKey(new Date());
  if (date === today) {
    return "اليوم";
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date === toDateKey(tomorrow)) {
    return "غدًا";
  }

  return formatArabicShortDate(fromDateKey(date));
}

type AppointmentRowProps = {
  appointment: Appointment;
  onDelete?: () => void;
};

export function AppointmentRow({ appointment, onDelete }: AppointmentRowProps) {
  const domain = DOMAIN_BY_KEY[appointment.domain];

  return (
    <View className="flex-row items-start gap-3 rounded-2xl border border-white/[0.055] bg-white/[0.022] p-3.5">
      <View
        className="items-center rounded-xl px-2.5 py-2"
        style={{ backgroundColor: domain.softColor }}
      >
        <AppText variant="bodySemiBold" color={domain.color} style={{ fontSize: 13 }}>
          {appointment.startTime}
        </AppText>
        <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
          {dateLabel(appointment.date)}
        </AppText>
      </View>

      <View className="flex-1 items-start">
        <AppText variant="bodyMedium" style={{ fontSize: 14 }}>
          {appointment.title}
        </AppText>
        <View className="mt-1 flex-row flex-wrap items-center gap-2">
          <View className="flex-row items-center gap-1">
            <CalendarClock size={11} color={domain.color} />
            <AppText variant="micro" color={domain.color} style={{ fontSize: 9 }}>
              {domain.shortLabel} · {appointment.durationMinutes} د
            </AppText>
          </View>
          {appointment.location ? (
            <View className="flex-row items-center gap-1">
              <MapPin size={11} color={colors.faint} />
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
                {appointment.location}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>

      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`حذف موعد ${appointment.title}`}
          hitSlop={8}
          onPress={onDelete}
          style={({ pressed }) => ({ opacity: pressed ? 0.55 : 0.75 })}
        >
          <Trash2 size={14} color={colors.faint} />
        </Pressable>
      ) : null}
    </View>
  );
}