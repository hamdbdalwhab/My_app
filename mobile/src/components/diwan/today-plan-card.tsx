import { useRouter } from "expo-router";
import { CalendarClock, ChevronLeft, Clock, Plus } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, View } from "react-native";

import { colors } from "@/constants/theme";
import { toDateKey } from "@/lib/date";
import { useLifeOSStore } from "@/store/life-store";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { TaskRow } from "@/components/planner/task-row";

export function TodayPlanCard() {
  const router = useRouter();
  const tasks = useLifeOSStore((state) => state.tasks);
  const appointments = useLifeOSStore((state) => state.appointments);
  const toggleTask = useLifeOSStore((state) => state.toggleTask);
  const today = toDateKey(new Date());

  const todayTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.dueDate === today)
        .sort((a, b) => {
          if (a.done !== b.done) {
            return a.done ? 1 : -1;
          }
          return (a.startTime ?? "23:59").localeCompare(b.startTime ?? "23:59");
        }),
    [tasks, today],
  );

  const todayAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.date === today)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [appointments, today],
  );

  const doneCount = todayTasks.filter((task) => task.done).length;
  const nextAppointment = todayAppointments[0];
  const shownTasks = todayTasks.slice(0, 3);

  return (
    <GlassCard
      className="mb-5"
      contentClassName="p-5"
      glowColor={colors.sky}
      intensity={25}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-xl bg-sky-400/10">
            <CalendarClock size={16} color={colors.sky} />
          </View>
          <View className="items-start">
            <AppText variant="micro" color={colors.sky}>
              التنفيذ اليومي
            </AppText>
            <AppText variant="heading">خطة اليوم</AppText>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="فتح المخطط"
          onPress={() => router.push("/plan")}
          className="flex-row items-center gap-1 rounded-full border border-sky-400/15 bg-sky-400/10 px-2.5 py-1.5"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <AppText variant="micro" color={colors.sky}>
            المخطط
          </AppText>
          <ChevronLeft size={11} color={colors.sky} />
        </Pressable>
      </View>

      {nextAppointment ? (
        <View className="mt-4 flex-row items-center gap-2.5 rounded-2xl border border-white/[0.055] bg-white/[0.025] p-3">
          <View className="items-center rounded-xl bg-sky-400/10 px-2.5 py-1.5">
            <Clock size={12} color={colors.sky} />
            <AppText variant="micro" color={colors.sky} style={{ fontSize: 9 }}>
              {nextAppointment.startTime}
            </AppText>
          </View>
          <View className="flex-1 items-start">
            <AppText variant="bodyMedium" style={{ fontSize: 13 }}>
              {nextAppointment.title}
            </AppText>
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
              {nextAppointment.durationMinutes} دقيقة
              {nextAppointment.location ? ` · ${nextAppointment.location}` : ""}
            </AppText>
          </View>
        </View>
      ) : null}

      {shownTasks.length > 0 ? (
        <View className="mt-3 gap-2">
          {shownTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              compact
              onToggle={() => toggleTask(task.id)}
            />
          ))}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إضافة أول مهمة لليوم"
          onPress={() => router.push("/plan?new=task")}
          className="mt-4 flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-sky-400/20 bg-sky-400/[0.035] py-3.5"
          style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
        >
          <Plus size={15} color={colors.sky} />
          <AppText variant="micro" color={colors.sky}>
            أضف أول مهمة أو موعد لهذا اليوم
          </AppText>
        </Pressable>
      )}

      {todayTasks.length > 0 ? (
        <View className="mt-3 flex-row items-center justify-between border-t border-white/[0.055] pt-3">
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
            {todayTasks.length - doneCount} مهمة متبقية
          </AppText>
          <View className="flex-row items-center gap-1">
            <AppText variant="micro" color={colors.sky} style={{ fontSize: 9 }}>
              إدارة الخطة
            </AppText>
            <ChevronLeft size={10} color={colors.sky} />
          </View>
        </View>
      ) : null}
    </GlassCard>
  );
}