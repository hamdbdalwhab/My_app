import { CalendarClock, Check, Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";

import type { DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import {
  ARABIC_WEEKDAY_INITIALS,
  ARABIC_WEEKDAYS,
  formatArabicDate,
  formatArabicShortDate,
  fromDateKey,
  getWeekDates,
  toDateKey,
} from "@/lib/date";
import type { Appointment, LifeTask } from "@/types/life";
import { AppText } from "@/components/ui/app-text";
import { AppointmentRow } from "@/components/planner/appointment-row";
import { TaskRow } from "@/components/planner/task-row";

function formatItemCount(count: number): string {
  if (count === 1) return "عنصر";
  if (count === 2) return "عنصران";
  if (count <= 10) return `${count} عناصر`;
  return `${count} عنصرًا`;
}

type WeekBoardProps = {
  tasks: LifeTask[];
  appointments: Appointment[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  accentColor: string;
  domainFilter?: DomainKey;
  onAddTask: (date: string) => void;
  onAddAppointment: (date: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string, title: string) => void;
  onDeleteAppointment: (appointmentId: string, title: string) => void;
};

export function WeekBoard({
  tasks,
  appointments,
  selectedDate,
  onSelectDate,
  accentColor,
  domainFilter,
  onAddTask,
  onAddAppointment,
  onToggleTask,
  onDeleteTask,
  onDeleteAppointment,
}: WeekBoardProps) {
  const today = toDateKey(new Date());
  const weekDates = getWeekDates(fromDateKey(selectedDate));
  const scopedTasks = domainFilter
    ? tasks.filter((task) => task.domain === domainFilter)
    : tasks;
  const scopedAppointments = domainFilter
    ? appointments.filter((appointment) => appointment.domain === domainFilter)
    : appointments;

  const selectedTasks = scopedTasks
    .filter((task) => task.dueDate === selectedDate)
    .sort((a, b) => {
      if (a.done !== b.done) {
        return a.done ? 1 : -1;
      }
      return (a.startTime ?? "23:59").localeCompare(b.startTime ?? "23:59");
    });
  const selectedAppointments = scopedAppointments
    .filter((appointment) => appointment.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const timeline = [
    ...selectedAppointments.map((appointment) => ({
      type: "appointment" as const,
      time: appointment.startTime,
      appointment,
    })),
    ...selectedTasks.map((task) => ({
      type: "task" as const,
      time: task.startTime ?? "99:99",
      task,
    })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  const weekTaskCount = weekDates.reduce(
    (sum, date) =>
      sum +
      scopedTasks.filter((task) => task.dueDate === toDateKey(date)).length,
    0,
  );
  const weekDoneCount = weekDates.reduce(
    (sum, date) =>
      sum +
      scopedTasks.filter(
        (task) => task.dueDate === toDateKey(date) && task.done,
      ).length,
    0,
  );
  const weekAppointmentCount = weekDates.reduce(
    (sum, date) =>
      sum +
      scopedAppointments.filter(
        (appointment) => appointment.date === toDateKey(date),
      ).length,
    0,
  );

  return (
    <View>
      <View className="flex-row gap-1">
        {weekDates.map((date) => {
          const key = toDateKey(date);
          const selected = key === selectedDate;
          const isToday = key === today;
          const dayTasks = scopedTasks.filter((task) => task.dueDate === key);
          const dayAppointments = scopedAppointments.filter(
            (appointment) => appointment.date === key,
          );
          const count = dayTasks.length + dayAppointments.length;
          const done = dayTasks.filter((task) => task.done).length;

          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${ARABIC_WEEKDAYS[date.getDay()]} ${date.getDate()}`}
              accessibilityState={{ selected }}
              onPress={() => onSelectDate(key)}
              className="flex-1 items-center rounded-2xl border py-2"
              style={{
                borderColor: selected
                  ? `${accentColor}99`
                  : isToday
                    ? "rgba(255,255,255,0.16)"
                    : "rgba(255,255,255,0.055)",
                backgroundColor: selected
                  ? `${accentColor}20`
                  : isToday
                    ? "rgba(255,255,255,0.045)"
                    : "rgba(255,255,255,0.018)",
              }}
            >
              <AppText
                variant="micro"
                color={selected ? accentColor : colors.faint}
                style={{ fontSize: 8 }}
              >
                {ARABIC_WEEKDAY_INITIALS[date.getDay()]}
              </AppText>
              <AppText
                variant="bodySemiBold"
                color={selected ? accentColor : isToday ? colors.text : colors.muted}
                style={{ fontSize: 15, marginTop: 1 }}
              >
                {date.getDate()}
              </AppText>
              <View className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <View
                  className="h-full rounded-full"
                  style={{
                    width:
                      dayTasks.length > 0
                        ? `${Math.round((done / dayTasks.length) * 100)}%`
                        : count > 0
                          ? "55%"
                          : "0%",
                    backgroundColor: selected ? accentColor : `${accentColor}88`,
                  }}
                />
              </View>
              <AppText
                variant="micro"
                color={count > 0 ? (selected ? accentColor : colors.muted) : colors.faint}
                style={{ fontSize: 7, marginTop: 3 }}
              >
                {count > 0 ? formatItemCount(count) : "—"}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-white/[0.05] bg-white/[0.022] px-3 py-2">
        <View className="items-start">
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
            {formatArabicDate(fromDateKey(selectedDate))}
          </AppText>
          <AppText variant="bodyMedium" style={{ fontSize: 12 }}>
            {selectedTasks.length + selectedAppointments.length > 0
              ? `${formatItemCount(
                  selectedTasks.length + selectedAppointments.length,
                )} في هذا اليوم`
              : "هذا اليوم مفتوح"}
          </AppText>
        </View>
        <View className="flex-row gap-1.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إضافة مهمة لهذا اليوم"
            onPress={() => onAddTask(selectedDate)}
            className="h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accentColor}1A` }}
          >
            <Plus size={14} color={accentColor} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إضافة موعد لهذا اليوم"
            onPress={() => onAddAppointment(selectedDate)}
            className="h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03]"
          >
            <CalendarClock size={14} color={colors.muted} />
          </Pressable>
        </View>
      </View>

      {timeline.length > 0 ? (
        <View className="mt-3 gap-2">
          {timeline.map((item) =>
            item.type === "appointment" ? (
              <AppointmentRow
                key={item.appointment.id}
                appointment={item.appointment}
                onDelete={() =>
                  onDeleteAppointment(item.appointment.id, item.appointment.title)
                }
              />
            ) : (
              <TaskRow
                key={item.task.id}
                task={item.task}
                compact
                onToggle={() => onToggleTask(item.task.id)}
                onDelete={() => onDeleteTask(item.task.id, item.task.title)}
              />
            ),
          )}
        </View>
      ) : (
        <View className="mt-3 items-center rounded-2xl border border-dashed border-white/[0.09] bg-white/[0.018] px-4 py-5">
          <View
            className="h-10 w-10 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${accentColor}12` }}
          >
            <Check size={18} color={accentColor} />
          </View>
          <AppText variant="bodyMedium" className="mt-2 text-center" style={{ fontSize: 12 }}>
            لا شيء محجوز في هذا اليوم
          </AppText>
          <AppText
            variant="micro"
            color={colors.faint}
            className="mt-1 text-center leading-5"
            style={{ fontSize: 9 }}
          >
            أضف مهمة أو موعدًا، أو احتفظ به كمساحة للتنفس.
          </AppText>
          <View className="mt-3 flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة مهمة"
              onPress={() => onAddTask(selectedDate)}
              className="flex-row items-center gap-1 rounded-xl px-3 py-2"
              style={{ backgroundColor: `${accentColor}18` }}
            >
              <Plus size={12} color={accentColor} />
              <AppText variant="micro" color={accentColor} style={{ fontSize: 8.5 }}>
                مهمة
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة موعد"
              onPress={() => onAddAppointment(selectedDate)}
              className="flex-row items-center gap-1 rounded-xl border border-white/[0.07] px-3 py-2"
            >
              <CalendarClock size={12} color={colors.muted} />
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 8.5 }}>
                موعد
              </AppText>
            </Pressable>
          </View>
        </View>
      )}

      <View className="mt-3 flex-row items-center justify-between border-t border-white/[0.045] pt-2.5">
        <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
          هذا الأسبوع · {formatArabicShortDate(weekDates[0] ?? new Date())}
        </AppText>
        <AppText variant="micro" color={colors.muted} style={{ fontSize: 8.5 }}>
          {weekDoneCount}/{weekTaskCount} مهمة · {weekAppointmentCount} موعد
        </AppText>
      </View>
    </View>
  );
}
