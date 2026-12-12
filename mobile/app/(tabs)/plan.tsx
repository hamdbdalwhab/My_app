import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Calendar,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronLeft,
  Clock,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react-native";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import {
  DOMAIN_BY_KEY,
  DOMAINS,
  isDomainKey,
  type DomainKey,
} from "@/constants/domains";
import { colors } from "@/constants/theme";
import { confirmDestructive } from "@/lib/confirm";
import {
  addDays,
  formatArabicDate,
  formatArabicShortDate,
  fromDateKey,
  getWeekDates,
  toDateKey,
} from "@/lib/date";
import { getGoalProgress } from "@/lib/goals";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatTile } from "@/components/ui/stat-tile";
import { AppointmentForm } from "@/components/planner/appointment-form";
import { AppointmentRow } from "@/components/planner/appointment-row";
import { GoalCard } from "@/components/goals/goal-card";
import { GoalForm } from "@/components/goals/goal-form";
import { ScoreRing } from "@/components/diwan/score-ring";
import { TaskForm } from "@/components/planner/task-form";
import { TaskRow } from "@/components/planner/task-row";
import { WeekBoard } from "@/components/planner/week-board";

type PlanTab = "today" | "week" | "upcoming" | "goals";

const TABS = [
  { key: "today", label: "اليوم", icon: Calendar },
  { key: "week", label: "الأسبوع", icon: CalendarDays },
  { key: "upcoming", label: "القادم", icon: Clock },
  { key: "goals", label: "الأهداف", icon: Target },
] as const;

export default function PlanScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    new?: string | string[];
    domain?: string | string[];
  }>();
  const today = toDateKey(new Date());
  const [tab, setTab] = useState<PlanTab>("today");
  const [taskFormVisible, setTaskFormVisible] = useState(false);
  const [appointmentFormVisible, setAppointmentFormVisible] = useState(false);
  const [goalFormVisible, setGoalFormVisible] = useState(false);
  const [formDomain, setFormDomain] = useState<DomainKey>("spirituality");
  const [goalDomain, setGoalDomain] = useState<DomainKey>("spirituality");
  const [formDate, setFormDate] = useState(today);
  const [weekDate, setWeekDate] = useState(today);

  const tasks = useLifeOSStore((state) => state.tasks);
  const appointments = useLifeOSStore((state) => state.appointments);
  const goals = useLifeOSStore((state) => state.goals);
  const entries = useLifeOSStore((state) => state.practiceEntries);
  const toggleTask = useLifeOSStore((state) => state.toggleTask);
  const deleteTask = useLifeOSStore((state) => state.deleteTask);
  const deleteAppointment = useLifeOSStore(
    (state) => state.deleteAppointment,
  );
  const toggleGoalMilestone = useLifeOSStore(
    (state) => state.toggleGoalMilestone,
  );
  const addGoalMilestone = useLifeOSStore((state) => state.addGoalMilestone);
  const toggleGoalDone = useLifeOSStore((state) => state.toggleGoalDone);
  const deleteGoal = useLifeOSStore((state) => state.deleteGoal);
  const updateGoalProgress = useLifeOSStore(
    (state) => state.updateGoalProgress,
  );

  const queryNew = Array.isArray(params.new) ? params.new[0] : params.new;
  const queryDomain = Array.isArray(params.domain)
    ? params.domain[0]
    : params.domain;

  useEffect(() => {
    if (!queryNew) {
      return;
    }

    if (isDomainKey(queryDomain)) {
      setFormDomain(queryDomain);
      setGoalDomain(queryDomain);
    }
    setFormDate(today);

    if (queryNew === "task") {
      setTaskFormVisible(true);
    } else if (queryNew === "appointment") {
      setAppointmentFormVisible(true);
    } else if (queryNew === "goal") {
      setGoalFormVisible(true);
    }

    router.setParams({ new: undefined, domain: undefined });
  }, [queryDomain, queryNew, router]);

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

  const doneTasks = todayTasks.filter((task) => task.done).length;

  const upcomingDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(new Date(), index + 1);
      const key = toDateKey(date);
      return {
        key,
        date,
        tasks: tasks
          .filter((task) => task.dueDate === key)
          .sort((a, b) =>
            (a.startTime ?? "23:59").localeCompare(b.startTime ?? "23:59"),
          ),
        appointments: appointments
          .filter((appointment) => appointment.date === key)
          .sort((a, b) => a.startTime.localeCompare(b.startTime)),
      };
    });
  }, [appointments, tasks]);

  const activeGoals = useMemo(
    () =>
      [...goals].sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === "done" ? 1 : -1;
        }
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [goals],
  );

  const weekLoad = useMemo(() => {
    const dates = new Set(
      getWeekDates(fromDateKey(weekDate)).map((date) => toDateKey(date)),
    );
    return DOMAINS.map((domain) => {
      const count =
        tasks.filter(
          (task) => task.domain === domain.key && dates.has(task.dueDate),
        ).length +
        appointments.filter(
          (appointment) =>
            appointment.domain === domain.key && dates.has(appointment.date),
        ).length;
      return { domain, count };
    })
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [appointments, tasks, weekDate]);

  const weekLoadMax = Math.max(1, ...weekLoad.map((item) => item.count));

  const openTaskForm = (date = today) => {
    setFormDate(date);
    setTaskFormVisible(true);
  };

  const openAppointmentForm = (date = today) => {
    setFormDate(date);
    setAppointmentFormVisible(true);
  };

  const taskCompletion =
    todayTasks.length > 0
      ? Math.round((doneTasks / todayTasks.length) * 100)
      : 0;

  const promptDeleteTask = (taskId: string, title: string) => {
    confirmDestructive({
      title: "حذف المهمة",
      message: `هل تريد حذف «${title}»؟`,
      onConfirm: () => deleteTask(taskId),
    });
  };

  const promptDeleteAppointment = (appointmentId: string, title: string) => {
    confirmDestructive({
      title: "حذف الموعد",
      message: `هل تريد حذف «${title}»؟`,
      onConfirm: () => deleteAppointment(appointmentId),
    });
  };

  const promptDeleteGoal = (goalId: string, title: string) => {
    confirmDestructive({
      title: "حذف الهدف",
      message: `هل تريد حذف هدف «${title}»؟`,
      onConfirm: () => deleteGoal(goalId),
    });
  };

  return (
    <Screen
      header={
        <ScreenHeader
          eyebrow="حياة • محرك التخطيط"
          title="المخطط"
          subtitle={`${formatArabicDate(new Date())} · نظّم وقتك قبل أن ينظمك`}
          accentColor={colors.sky}
          actionIcon={Sparkles}
          actionLabel="فتح الإضافة السريعة"
          onAction={() => router.push("/magic")}
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(480)}>
        <GlassCard
          className="mb-4"
          contentClassName="p-5"
          glowColor={colors.sky}
          intensity={28}
        >
          <View
            pointerEvents="none"
            className="absolute -left-12 -top-14 h-40 w-40 rounded-full bg-sky-400 opacity-[0.07]"
          />
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 items-start">
              <AppText variant="micro" color={colors.sky}>
                لوحة التنفيذ
              </AppText>
              <AppText variant="heading" className="mt-0.5">
                {todayTasks.length > 0
                  ? `${doneTasks}/${todayTasks.length} مهمة اليوم`
                  : "يوم بلا مهام؟ لنبنِه"}
              </AppText>
              <AppText
                variant="micro"
                color={colors.muted}
                className="mt-1 leading-5"
                style={{ fontSize: 9 }}
              >
                {formatArabicDate(new Date())} · {todayAppointments.length} موعد
              </AppText>
              <View className="mt-2 flex-row gap-1.5">
                <View className="rounded-full border border-sky-400/15 bg-sky-400/10 px-2 py-1">
                  <AppText variant="micro" color={colors.sky} style={{ fontSize: 8 }}>
                    تركيز اليوم
                  </AppText>
                </View>
                <View className="rounded-full border border-white/[0.06] bg-white/[0.025] px-2 py-1">
                  <AppText variant="micro" color={colors.muted} style={{ fontSize: 8 }}>
                    {upcomingDays.filter((day) => day.tasks.length + day.appointments.length > 0).length} أيام قادمة
                  </AppText>
                </View>
              </View>
            </View>

            <ScoreRing
              score={taskCompletion}
              size={86}
              strokeWidth={7}
              color={colors.sky}
              secondaryColor={colors.cyan}
              label="مهام اليوم"
              compact
            />
          </View>

          <View className="mt-4 flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة مهمة"
              onPress={() => {
                setFormDomain("spirituality");
                openTaskForm(today);
              }}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-3"
              style={{ backgroundColor: colors.sky }}
            >
              <Plus size={14} color="#04140F" />
              <AppText variant="bodyMedium" color="#04140F" style={{ fontSize: 12 }}>
                مهمة جديدة
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة موعد"
              onPress={() => {
                setFormDomain("relationships");
                openAppointmentForm(today);
              }}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-sky-400/20 bg-sky-400/10 py-3"
            >
              <CalendarClock size={14} color={colors.sky} />
              <AppText variant="bodyMedium" color={colors.sky} style={{ fontSize: 12 }}>
                موعد جديد
              </AppText>
            </Pressable>
          </View>
        </GlassCard>
      </Animated.View>

      <SegmentedControl
        options={TABS}
        value={tab}
        onChange={setTab}
        accentColor={colors.sky}
        className="mb-4"
      />

      {tab === "today" ? (
        <Animated.View entering={FadeInDown.duration(420)}>
          <PlanSection
            title="مواعيد اليوم"
            subtitle={formatArabicDate(new Date())}
            accentColor={colors.sky}
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="إضافة موعد"
                onPress={() => openAppointmentForm(today)}
                className="h-7 w-7 items-center justify-center rounded-lg bg-sky-400/10"
              >
                <Plus size={13} color={colors.sky} />
              </Pressable>
            }
          >
            {todayAppointments.length > 0 ? (
              <View className="mt-3 gap-2">
                {todayAppointments.map((appointment) => (
                  <AppointmentRow
                    key={appointment.id}
                    appointment={appointment}
                    onDelete={() =>
                      promptDeleteAppointment(appointment.id, appointment.title)
                    }
                  />
                ))}
              </View>
            ) : (
              <PlanEmpty
                icon={CalendarClock}
                title="لا مواعيد اليوم"
                body="أضف موعدًا واحدًا محددًا، واترك بقية اليوم مرنًا."
                actionLabel="أضف موعدًا"
                onAction={() => openAppointmentForm(today)}
                accentColor={colors.sky}
              />
            )}
          </PlanSection>

          <PlanSection
            title="مهام اليوم"
            subtitle={`${doneTasks} من ${todayTasks.length} مكتملة`}
            accentColor={colors.emerald}
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="إضافة مهمة"
                onPress={() => openTaskForm(today)}
                className="h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/10"
              >
                <Plus size={13} color={colors.emeraldLight} />
              </Pressable>
            }
          >
            {todayTasks.length > 0 ? (
              <View className="mt-3 gap-2">
                {todayTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={() => toggleTask(task.id)}
                    onDelete={() => promptDeleteTask(task.id, task.title)}
                  />
                ))}
              </View>
            ) : (
              <PlanEmpty
                icon={Check}
                title="لا مهام اليوم"
                body="مهمة واحدة واضحة أفضل من عشرة أفكار مبعثرة."
                actionLabel="أضف مهمة"
                onAction={() => openTaskForm(today)}
                accentColor={colors.emeraldLight}
              />
            )}
          </PlanSection>

          <PlanSection
            title="ملخص سريع"
            subtitle="حتى تعرف أين تقف"
            accentColor={colors.purple}
          >
            <View className="mt-3 flex-row flex-wrap justify-between gap-y-2">
              <View style={{ width: "48.5%" }}>
                <StatTile
                  label="مهام مكتملة"
                  value={`${doneTasks}/${todayTasks.length}`}
                  accentColor={colors.emerald}
                />
              </View>
              <View style={{ width: "48.5%" }}>
                <StatTile
                  label="مواعيد اليوم"
                  value={`${todayAppointments.length}`}
                  accentColor={colors.sky}
                />
              </View>
              <View style={{ width: "48.5%" }}>
                <StatTile
                  label="نسبة اليوم"
                  value={`${taskCompletion}%`}
                  accentColor={colors.purple}
                />
              </View>
              <View style={{ width: "48.5%" }}>
                <StatTile
                  label="قادم في ٧ أيام"
                  value={`${
                    upcomingDays.reduce(
                      (sum, day) => sum + day.tasks.length + day.appointments.length,
                      0,
                    )
                  }`}
                  accentColor={colors.amber}
                />
              </View>
            </View>
          </PlanSection>
        </Animated.View>
      ) : null}

      {tab === "week" ? (
        <Animated.View entering={FadeInDown.duration(420)}>
          <PlanSection
            title="أجندة الأسبوع"
            subtitle="سبعة أيام في صورة واحدة"
            accentColor={colors.sky}
          >
            <View className="mt-3">
              <WeekBoard
                tasks={tasks}
                appointments={appointments}
                selectedDate={weekDate}
                onSelectDate={setWeekDate}
                accentColor={colors.sky}
                onAddTask={(date) => {
                  setFormDomain("spirituality");
                  openTaskForm(date);
                }}
                onAddAppointment={(date) => {
                  setFormDomain("relationships");
                  openAppointmentForm(date);
                }}
                onToggleTask={toggleTask}
                onDeleteTask={promptDeleteTask}
                onDeleteAppointment={promptDeleteAppointment}
              />
            </View>
          </PlanSection>

          <PlanSection
            title="حِمل الأسبوع"
            subtitle="أين يتكدس وقتك؟"
            accentColor={colors.purple}
          >
            {weekLoad.length > 0 ? (
              <View className="mt-3 gap-3">
                {weekLoad.map(({ domain, count }) => {
                  const Icon = domain.icon;
                  return (
                    <View key={domain.key} className="flex-row items-center gap-2.5">
                      <View
                        className="h-8 w-8 items-center justify-center rounded-xl"
                        style={{ backgroundColor: domain.softColor }}
                      >
                        <Icon size={14} color={domain.color} />
                      </View>
                      <View className="flex-1">
                        <View className="flex-row items-center justify-between">
                          <AppText variant="micro" color={colors.muted} style={{ fontSize: 9.5 }}>
                            {domain.label}
                          </AppText>
                          <AppText variant="micro" color={domain.color} style={{ fontSize: 8.5 }}>
                            {count} عنصر
                          </AppText>
                        </View>
                        <View className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.round((count / weekLoadMax) * 100)}%`,
                              backgroundColor: domain.color,
                            }}
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
                <AppText variant="micro" color={colors.faint} className="leading-5" style={{ fontSize: 8.5 }}>
                  استخدم هذا التوزيع لتقليل التكدس، أو لتخصيص وقت محمي للمساحة
                  الأكثر احتياجًا.
                </AppText>
              </View>
            ) : (
              <PlanEmpty
                icon={CalendarDays}
                title="أسبوعك مفتوح"
                body="لا مهام أو مواعيد هذا الأسبوع. ابدأ بعنصر واحد وابنِ إيقاعك."
                actionLabel="أضف مهمة"
                onAction={() => openTaskForm(toDateKey(getWeekDates()[0] ?? new Date()))}
                accentColor={colors.purple}
              />
            )}
          </PlanSection>
        </Animated.View>
      ) : null}

      {tab === "upcoming" ? (
        <Animated.View entering={FadeInDown.duration(420)}>
          <PlanSection
            title="الأيام السبعة القادمة"
            subtitle="نظرة قبل أن تصبح عاجلة"
            accentColor={colors.sky}
          >
            <View className="mt-3 gap-4">
              {upcomingDays.map((day) => {
                if (day.tasks.length === 0 && day.appointments.length === 0) {
                  return null;
                }

                return (
                  <View key={day.key}>
                    <View className="flex-row items-center gap-2">
                      <View className="h-2 w-2 rounded-full bg-sky-400" />
                      <AppText variant="bodyMedium" style={{ fontSize: 12 }}>
                        {formatArabicShortDate(day.date)}
                      </AppText>
                      <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                        {day.tasks.length + day.appointments.length} عنصر
                      </AppText>
                    </View>
                    <View className="mt-2 gap-2">
                      {day.appointments.map((appointment) => (
                        <AppointmentRow
                          key={appointment.id}
                          appointment={appointment}
                          onDelete={() =>
                            promptDeleteAppointment(
                              appointment.id,
                              appointment.title,
                            )
                          }
                        />
                      ))}
                      {day.tasks.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          compact
                          onToggle={() => toggleTask(task.id)}
                          onDelete={() => promptDeleteTask(task.id, task.title)}
                        />
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
            {upcomingDays.every(
              (day) => day.tasks.length === 0 && day.appointments.length === 0,
            ) ? (
              <PlanEmpty
                icon={Calendar}
                title="الأسبوع القادم فارغ"
                body="احجز موعدًا أو ضع مهمة قادمة حتى لا تفاجئك الأيام."
                actionLabel="أضف موعدًا"
                onAction={() => openAppointmentForm(today)}
                accentColor={colors.sky}
              />
            ) : null}
          </PlanSection>
        </Animated.View>
      ) : null}

      {tab === "goals" ? (
        <Animated.View entering={FadeInDown.duration(420)}>
          <PlanSection
            title="هدف جديد"
            subtitle="اختر المساحة التي ينتمي إليها"
            accentColor={colors.purple}
          >
            <View className="mt-3 flex-row flex-wrap gap-2">
              {DOMAINS.map((domain) => {
                const selected = domain.key === goalDomain;
                const Icon = domain.icon;
                return (
                  <Pressable
                    key={domain.key}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setGoalDomain(domain.key)}
                    className="flex-row items-center gap-1.5 rounded-full border px-2.5 py-1.5"
                    style={{
                      borderColor: selected
                        ? domain.color
                        : "rgba(255,255,255,0.07)",
                      backgroundColor: selected
                        ? domain.softColor
                        : "rgba(255,255,255,0.022)",
                    }}
                  >
                    <Icon
                      size={12}
                      color={selected ? domain.color : colors.faint}
                    />
                    <AppText
                      variant="micro"
                      color={selected ? domain.color : colors.muted}
                      style={{ fontSize: 9 }}
                    >
                      {domain.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إنشاء هدف"
              onPress={() => setGoalFormVisible(true)}
              className="mt-3 flex-row items-center justify-center gap-1.5 rounded-xl py-3"
              style={{ backgroundColor: DOMAIN_BY_KEY[goalDomain].color }}
            >
              <Target size={14} color="#04140F" />
              <AppText variant="bodyMedium" color="#04140F" style={{ fontSize: 12 }}>
                هدف في {DOMAIN_BY_KEY[goalDomain].label}
              </AppText>
            </Pressable>
          </PlanSection>

          <PlanSection
            title="كل الأهداف"
            subtitle={`${activeGoals.filter((goal) => goal.status !== "done").length} هدف نشط`}
            accentColor={colors.purple}
          >
            {activeGoals.length > 0 ? (
              <View className="mt-3 gap-3">
                {activeGoals.map((goal) => {
                  const domain = DOMAIN_BY_KEY[goal.domain];
                  return (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      progress={getGoalProgress(goal, entries, tasks)}
                      accentColor={domain.color}
                      onToggleMilestone={(milestoneId) =>
                        toggleGoalMilestone(goal.id, milestoneId)
                      }
                      onAddMilestone={(title) =>
                        addGoalMilestone(goal.id, title)
                      }
                      onToggleDone={() => toggleGoalDone(goal.id)}
                      onDelete={() => promptDeleteGoal(goal.id, goal.title)}
                      onAdjustManual={(delta) =>
                        updateGoalProgress(
                          goal.id,
                          goal.manualProgress + delta,
                        )
                      }
                    />
                  );
                })}
              </View>
            ) : (
              <PlanEmpty
                icon={Target}
                title="لا أهداف بعد"
                body="الخطة بلا هدف تصبح قائمة مهام لا تنتهي. ابدأ بهدف واحد."
                actionLabel="أنشئ هدفًا"
                onAction={() => setGoalFormVisible(true)}
                accentColor={colors.purple}
              />
            )}
          </PlanSection>
        </Animated.View>
      ) : null}

      <TaskForm
        visible={taskFormVisible}
        onClose={() => setTaskFormVisible(false)}
        initialDomain={formDomain}
        initialDate={formDate}
      />
      <AppointmentForm
        visible={appointmentFormVisible}
        onClose={() => setAppointmentFormVisible(false)}
        initialDomain={formDomain}
        initialDate={formDate}
      />
      <GoalForm
        visible={goalFormVisible}
        onClose={() => setGoalFormVisible(false)}
        domain={DOMAIN_BY_KEY[goalDomain]}
      />
    </Screen>
  );
}

function PlanSection({
  title,
  subtitle,
  accentColor,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  accentColor: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <GlassCard
      className="mb-4"
      contentClassName="p-4"
      glowColor={accentColor}
      intensity={23}
    >
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1 items-start">
          <AppText variant="micro" color={accentColor} style={{ fontSize: 9 }}>
            {subtitle}
          </AppText>
          <AppText variant="heading" style={{ fontSize: 16 }}>
            {title}
          </AppText>
        </View>
        {action}
      </View>
      {children}
    </GlassCard>
  );
}

function PlanEmpty({
  icon: Icon,
  title,
  body,
  actionLabel,
  onAction,
  accentColor,
}: {
  icon: typeof Target;
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
  accentColor: string;
}) {
  return (
    <View className="mt-3 items-center rounded-2xl border border-dashed border-white/[0.09] bg-white/[0.018] px-5 py-6">
      <View
        className="h-10 w-10 items-center justify-center rounded-2xl"
        style={{ backgroundColor: `${accentColor}14` }}
      >
        <Icon size={18} color={accentColor} />
      </View>
      <AppText variant="bodySemiBold" className="mt-3 text-center" style={{ fontSize: 13 }}>
        {title}
      </AppText>
      <AppText
        variant="caption"
        color={colors.muted}
        className="mt-1 text-center leading-5"
        style={{ fontSize: 10 }}
      >
        {body}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        onPress={onAction}
        className="mt-3 flex-row items-center gap-1.5 rounded-xl px-3 py-2"
        style={{ backgroundColor: `${accentColor}18` }}
      >
        <Plus size={12} color={accentColor} />
        <AppText variant="micro" color={accentColor} style={{ fontSize: 9 }}>
          {actionLabel}
        </AppText>
      </Pressable>
    </View>
  );
}