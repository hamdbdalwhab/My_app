import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Calendar,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Flame,
  Layers,
  Plus,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import { useMemo, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import {
  getDomain,
  type DomainDefinition,
  type DomainKey,
} from "@/constants/domains";
import {
  getDomainPractices,
  getPracticeCategories,
} from "@/constants/practices";
import { colors } from "@/constants/theme";
import { confirmDestructive } from "@/lib/confirm";
import {
  formatArabicDate,
  formatArabicShortDate,
  fromDateKey,
  toDateKey,
} from "@/lib/date";
import { formatPercent } from "@/lib/format";
import { getGoalProgress } from "@/lib/goals";
import {
  calculateDomainDayScore,
  getPracticeEntryKey,
  isPracticeComplete,
  isPracticeDue,
} from "@/lib/practices";
import { buildDomainReport } from "@/lib/reports";
import { useLifeOSStore } from "@/store/life-store";
import { Screen } from "@/components/layout/screen";
import { ScreenHeader } from "@/components/layout/screen-header";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatTile } from "@/components/ui/stat-tile";
import { PracticeRow } from "@/components/practices/practice-row";
import { PrayerBoard } from "@/components/practices/prayer-board";
import { GoalCard } from "@/components/goals/goal-card";
import { GoalForm } from "@/components/goals/goal-form";
import { ManualLogForm } from "@/components/logs/manual-log-form";
import { DonutChart } from "@/components/charts/donut-chart";
import { MiniPulseBars } from "@/components/charts/mini-pulse-bars";
import { TrendChart } from "@/components/charts/trend-chart";
import { WeekdayRhythm } from "@/components/charts/weekday-rhythm";
import { ScoreRing } from "@/components/diwan/score-ring";
import { AppointmentForm } from "@/components/planner/appointment-form";
import { AppointmentRow } from "@/components/planner/appointment-row";
import { TaskForm } from "@/components/planner/task-form";
import { TaskRow } from "@/components/planner/task-row";
import { WeekBoard } from "@/components/planner/week-board";

type TabKey = "today" | "plan" | "goals" | "log" | "report";
type PeriodKey = "7" | "30" | "90";

const TAB_OPTIONS = [
  { key: "today", label: "اليوم", icon: Calendar },
  { key: "plan", label: "الخطة", icon: CalendarDays },
  { key: "goals", label: "الأهداف", icon: Target },
  { key: "log", label: "السجل", icon: FileText },
  { key: "report", label: "التقارير", icon: Layers },
] as const;

const PERIOD_OPTIONS = [
  { key: "7", label: "٧ أيام" },
  { key: "30", label: "٣٠ يومًا" },
  { key: "90", label: "٩٠ يومًا" },
] as const;

export default function SpaceScreen() {
  const params = useLocalSearchParams<{ domain?: string | string[] }>();
  const raw = Array.isArray(params.domain) ? params.domain[0] : params.domain;
  const domain = getDomain(raw);

  if (!domain) {
    return <Redirect href="/spaces" />;
  }

  return <SpaceWorkspace domain={domain} />;
}

function SpaceWorkspace({ domain }: { domain: DomainDefinition }) {
  const router = useRouter();
  const today = toDateKey(new Date());
  const [tab, setTab] = useState<TabKey>("today");
  const [period, setPeriod] = useState<PeriodKey>("30");
  const [goalFormVisible, setGoalFormVisible] = useState(false);
  const [manualLogVisible, setManualLogVisible] = useState(false);
  const [taskFormVisible, setTaskFormVisible] = useState(false);
  const [appointmentFormVisible, setAppointmentFormVisible] = useState(false);
  const [planDate, setPlanDate] = useState(today);

  const entries = useLifeOSStore((state) => state.practiceEntries);
  const manualLogs = useLifeOSStore((state) => state.manualLogs);
  const tasks = useLifeOSStore((state) => state.tasks);
  const appointments = useLifeOSStore((state) => state.appointments);
  const goals = useLifeOSStore((state) => state.goals);

  const setPracticeValue = useLifeOSStore((state) => state.setPracticeValue);
  const setPrayerStatus = useLifeOSStore((state) => state.setPrayerStatus);
  const togglePractice = useLifeOSStore((state) => state.togglePractice);
  const clearPractice = useLifeOSStore((state) => state.clearPractice);
  const toggleTask = useLifeOSStore((state) => state.toggleTask);
  const deleteTask = useLifeOSStore((state) => state.deleteTask);
  const toggleGoalMilestone = useLifeOSStore(
    (state) => state.toggleGoalMilestone,
  );
  const addGoalMilestone = useLifeOSStore((state) => state.addGoalMilestone);
  const toggleGoalDone = useLifeOSStore((state) => state.toggleGoalDone);
  const deleteGoal = useLifeOSStore((state) => state.deleteGoal);
  const updateGoalProgress = useLifeOSStore(
    (state) => state.updateGoalProgress,
  );
  const deleteAppointment = useLifeOSStore(
    (state) => state.deleteAppointment,
  );
  const deleteManualLog = useLifeOSStore((state) => state.deleteManualLog);

  const progress = useMemo(
    () =>
      calculateDomainDayScore(domain.key, entries, today, manualLogs),
    [domain.key, entries, manualLogs, today],
  );

  const report = useMemo(
    () =>
      buildDomainReport(
        domain.key,
        entries,
        new Date(),
        Number(period),
        manualLogs,
      ),
    [domain.key, entries, manualLogs, period],
  );

  const summary = useMemo(
    () =>
      buildDomainReport(domain.key, entries, new Date(), 30, manualLogs),
    [domain.key, entries, manualLogs],
  );

  const categories = useMemo(() => getPracticeCategories(domain.key), [domain.key]);

  const todayTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task.domain === domain.key && task.dueDate === today,
      ),
    [domain.key, tasks, today],
  );

  const todayAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          appointment.domain === domain.key && appointment.date === today,
      ),
    [appointments, domain.key, today],
  );

  const domainGoals = useMemo(
    () => goals.filter((goal) => goal.domain === domain.key),
    [domain.key, goals],
  );

  const domainLogs = useMemo(
    () => manualLogs.filter((log) => log.domain === domain.key),
    [domain.key, manualLogs],
  );

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/spaces");
    }
  };

  const promptDeleteTask = (taskId: string, title: string) => {
    confirmDestructive({
      title: "حذف المهمة",
      message: `هل تريد حذف «${title}»؟`,
      onConfirm: () => deleteTask(taskId),
    });
  };

  const promptDeleteGoal = (goalId: string, title: string) => {
    confirmDestructive({
      title: "حذف الهدف",
      message: `هل تريد حذف هدف «${title}»؟`,
      onConfirm: () => deleteGoal(goalId),
    });
  };

  const promptDeleteLog = (logId: string, title: string) => {
    confirmDestructive({
      title: "حذف السجل",
      message: `هل تريد حذف «${title}»؟`,
      onConfirm: () => deleteManualLog(logId),
    });
  };

  const promptDeleteAppointment = (appointmentId: string, title: string) => {
    confirmDestructive({
      title: "حذف الموعد",
      message: `هل تريد حذف «${title}»؟`,
      onConfirm: () => deleteAppointment(appointmentId),
    });
  };

  const openTaskForm = (date = today) => {
    setPlanDate(date);
    setTaskFormVisible(true);
  };

  const openAppointmentForm = (date = today) => {
    setPlanDate(date);
    setAppointmentFormVisible(true);
  };

  const requiredLabel = `${progress.requiredCompleted}/${progress.requiredTotal}`;
  const optionalLabel = `${progress.optionalCompleted}/${progress.optionalTotal}`;
  const Icon = domain.icon;

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          eyebrow="حياة • مساحة عمل مستقلة"
          title={domain.label}
          subtitle={`${formatArabicDate(new Date())} · ${requiredLabel} أساسي · ${optionalLabel} سنة`}
          accentColor={domain.color}
          actionIcon={ChevronRight}
          actionLabel="رجوع"
          onAction={goBack}
        />
      }
    >
      {tab === "today" ? (
        <Animated.View entering={FadeInDown.duration(480)}>
          <GlassCard
            className="mb-4"
            contentClassName="p-5"
            glowColor={domain.color}
            intensity={30}
          >
          <View
            pointerEvents="none"
            className="absolute -left-14 -top-16 h-44 w-44 rounded-full opacity-[0.12]"
            style={{ backgroundColor: domain.color }}
          />
          <View
            pointerEvents="none"
            className="absolute -bottom-20 -right-12 h-40 w-40 rounded-full opacity-[0.08]"
            style={{ backgroundColor: domain.gradient[1] }}
          />

          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1 items-start">
              <View className="flex-row items-center gap-2.5">
                <LinearGradient
                  colors={domain.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: domain.color,
                    shadowOpacity: 0.32,
                    shadowRadius: 14,
                    shadowOffset: { width: 0, height: 7 },
                  }}
                >
                  <Icon size={20} color="#F8FAFC" strokeWidth={2} />
                </LinearGradient>
                <View className="items-start">
                  <AppText variant="micro" color={domain.color} style={{ fontSize: 8.5 }}>
                    مساحة حية · نبض محسوب
                  </AppText>
                  <AppText variant="title" style={{ fontSize: 25, lineHeight: 30 }}>
                    {domain.label}
                  </AppText>
                </View>
              </View>
              <AppText
                variant="micro"
                color={colors.muted}
                className="mt-2 leading-5"
                style={{ fontSize: 10 }}
              >
                {domain.description}
              </AppText>
            </View>

            <ScoreRing
              score={progress.score}
              size={94}
              strokeWidth={8}
              color={domain.color}
              secondaryColor={domain.gradient[1]}
              label="نبض اليوم"
              compact
            />
          </View>

          <View className="mt-4 flex-row gap-2">
            <View className="flex-1 rounded-xl border border-white/[0.055] bg-white/[0.028] px-3 py-2">
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                الأساسيات
              </AppText>
              <View className="mt-1 flex-row items-center justify-between">
                <AppText variant="bodyMedium" color={domain.color} style={{ fontSize: 12 }}>
                  {requiredLabel}
                </AppText>
                <View className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06] mx-2">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${
                        progress.requiredTotal > 0
                          ? Math.round(
                              (progress.requiredCompleted / progress.requiredTotal) * 100,
                            )
                          : 0
                      }%`,
                      backgroundColor: domain.color,
                    }}
                  />
                </View>
              </View>
            </View>
            <View className="flex-1 rounded-xl border border-white/[0.055] bg-white/[0.028] px-3 py-2">
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                السنن والإضافات
              </AppText>
              <View className="mt-1 flex-row items-center justify-between">
                <AppText variant="bodyMedium" color={colors.amber} style={{ fontSize: 12 }}>
                  {optionalLabel}
                </AppText>
                <View className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06] mx-2">
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${
                        progress.optionalTotal > 0
                          ? Math.round(
                              (progress.optionalCompleted / progress.optionalTotal) * 100,
                            )
                          : 0
                      }%`,
                      backgroundColor: colors.amber,
                    }}
                  />
                </View>
              </View>
            </View>
          </View>

          <View className="mt-2 flex-row items-center gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.022] px-3 py-2.5">
            <View style={{ width: 88 }}>
              <MiniPulseBars days={summary.days.slice(-7)} color={domain.color} height={28} />
            </View>
            <View className="flex-1 items-start">
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 9 }}>
                إيقاع آخر ٧ أيام
              </AppText>
              <AppText
                variant="bodyMedium"
                numberOfLines={1}
                style={{ fontSize: 10.5, marginTop: 1 }}
              >
                متوسط {formatPercent(summary.averageScore)}
                {summary.bestDay
                  ? ` · أفضل ${formatPercent(summary.bestDay.score)}`
                  : ""}
              </AppText>
            </View>
            <View
              accessible
              accessibilityLabel={`سلسلة ${summary.currentStreak} يوم`}
              className="flex-row items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-1"
            >
              <Flame size={10} color={summary.currentStreak > 0 ? colors.amber : colors.faint} />
              <AppText
                variant="micro"
                color={summary.currentStreak > 0 ? colors.amber : colors.faint}
                style={{ fontSize: 8 }}
              >
                {summary.currentStreak} يوم
              </AppText>
            </View>
          </View>

          <View className="mt-3 flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة سجل يدوي"
              onPress={() => setManualLogVisible(true)}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.025] py-2.5"
              style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
            >
              <Plus size={13} color={domain.color} />
              <AppText variant="micro" color={domain.color}>
                سجل يدوي
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة هدف جديد"
              onPress={() => setGoalFormVisible(true)}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5"
              style={({ pressed }) => ({
                opacity: pressed ? 0.65 : 1,
                backgroundColor: domain.softColor,
                borderWidth: 1,
                borderColor: `${domain.color}33`,
              })}
            >
              <Target size={13} color={domain.color} />
              <AppText variant="micro" color={domain.color}>
                هدف جديد
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة مهمة لهذه المساحة"
              onPress={() => openTaskForm()}
              className="h-[34px] w-[34px] items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025]"
              style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
            >
              <CalendarPlus size={14} color={colors.muted} />
            </Pressable>
          </View>
          </GlassCard>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(80).duration(480)}>
        <View className="mb-3 flex-row gap-1">
          {TAB_OPTIONS.map((option) => {
            const selected = option.key === tab;
            const TabIcon = option.icon;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="tab"
                accessibilityLabel={option.label}
                accessibilityState={{ selected }}
                onPress={() => setTab(option.key)}
                className="flex-1 flex-row items-center justify-center gap-1 rounded-xl border px-1 py-2.5"
                style={{
                  borderColor: selected ? `${domain.color}55` : "rgba(255,255,255,0.065)",
                  backgroundColor: selected ? domain.softColor : "rgba(255,255,255,0.022)",
                }}
              >
                <TabIcon
                  size={11}
                  color={selected ? domain.color : colors.faint}
                  strokeWidth={selected ? 2.3 : 1.9}
                />
                <AppText
                  variant="micro"
                  color={selected ? domain.color : colors.muted}
                  style={{ fontSize: 9 }}
                >
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      {tab === "today" ? (
        <TodayPane
          domain={domain}
          today={today}
          entries={entries}
          categories={categories}
          todayTasks={todayTasks}
          todayAppointments={todayAppointments}
          onSetPracticeValue={setPracticeValue}
          onSetPrayerStatus={setPrayerStatus}
          onTogglePractice={togglePractice}
          onClearPractice={clearPractice}
          onToggleTask={toggleTask}
          onDeleteTask={promptDeleteTask}
          onDeleteAppointment={promptDeleteAppointment}
          onAddTask={() => openTaskForm()}
          onAddAppointment={() => openAppointmentForm()}
        />
      ) : null}

      {tab === "plan" ? (
        <PlanPane
          domain={domain}
          today={today}
          tasks={tasks}
          appointments={appointments}
          planDate={planDate}
          onPlanDateChange={setPlanDate}
          onAddTask={openTaskForm}
          onAddAppointment={openAppointmentForm}
          onToggleTask={toggleTask}
          onDeleteTask={promptDeleteTask}
          onDeleteAppointment={promptDeleteAppointment}
        />
      ) : null}

      {tab === "goals" ? (
        <GoalsPane
          domain={domain}
          goals={domainGoals}
          entries={entries}
          tasks={tasks}
          onNewGoal={() => setGoalFormVisible(true)}
          onToggleMilestone={toggleGoalMilestone}
          onAddMilestone={addGoalMilestone}
          onToggleDone={toggleGoalDone}
          onDelete={promptDeleteGoal}
          onAdjustManual={(goalId, progressValue) =>
            updateGoalProgress(goalId, progressValue)
          }
        />
      ) : null}

      {tab === "log" ? (
        <LogPane
          domain={domain}
          reportDays={report.days}
          logs={domainLogs}
          onNewLog={() => setManualLogVisible(true)}
          onDeleteLog={promptDeleteLog}
        />
      ) : null}

      {tab === "report" ? (
        <ReportPane
          domain={domain}
          report={report}
          period={period}
          onPeriodChange={setPeriod}
          manualLogCount={domainLogs.length}
        />
      ) : null}

      <TaskForm
        visible={taskFormVisible}
        onClose={() => setTaskFormVisible(false)}
        initialDomain={domain.key}
        initialDate={planDate}
      />
      <AppointmentForm
        visible={appointmentFormVisible}
        onClose={() => setAppointmentFormVisible(false)}
        initialDomain={domain.key}
        initialDate={planDate}
      />
      <GoalForm
        visible={goalFormVisible}
        onClose={() => setGoalFormVisible(false)}
        domain={domain}
      />
      <ManualLogForm
        visible={manualLogVisible}
        onClose={() => setManualLogVisible(false)}
        domain={domain}
      />
    </Screen>
  );
}

function SectionCard({
  title,
  subtitle,
  accentColor,
  action,
  children,
  className = "mb-4",
}: {
  title: string;
  subtitle?: string;
  accentColor: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <GlassCard
      className={className}
      contentClassName="p-4"
      glowColor={accentColor}
      intensity={24}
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

function EmptyState({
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
    <View className="items-center rounded-2xl border border-dashed border-white/[0.09] bg-white/[0.018] px-5 py-7">
      <View
        className="h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: `${accentColor}14` }}
      >
        <Icon size={20} color={accentColor} />
      </View>
      <AppText variant="bodySemiBold" className="mt-3 text-center">
        {title}
      </AppText>
      <AppText
        variant="caption"
        color={colors.muted}
        className="mt-1 text-center leading-5"
      >
        {body}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        onPress={onAction}
        className="mt-4 flex-row items-center gap-1.5 rounded-xl px-3 py-2"
        style={{ backgroundColor: `${accentColor}18` }}
      >
        <Plus size={13} color={accentColor} />
        <AppText variant="micro" color={accentColor}>
          {actionLabel}
        </AppText>
      </Pressable>
    </View>
  );
}

function TodayPane({
  domain,
  today,
  entries,
  categories,
  todayTasks,
  todayAppointments,
  onSetPracticeValue,
  onSetPrayerStatus,
  onTogglePractice,
  onClearPractice,
  onToggleTask,
  onDeleteTask,
  onDeleteAppointment,
  onAddTask,
  onAddAppointment,
}: {
  domain: DomainDefinition;
  today: string;
  entries: ReturnType<typeof useLifeOSStore.getState>["practiceEntries"];
  categories: string[];
  todayTasks: ReturnType<typeof useLifeOSStore.getState>["tasks"];
  todayAppointments: ReturnType<typeof useLifeOSStore.getState>["appointments"];
  onSetPracticeValue: (practiceId: string, value: number) => void;
  onSetPrayerStatus: (
    practiceId: string,
    status: "congregation" | "on_time" | "late" | "missed",
  ) => void;
  onTogglePractice: (practiceId: string) => void;
  onClearPractice: (practiceId: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string, title: string) => void;
  onDeleteAppointment: (appointmentId: string, title: string) => void;
  onAddTask: () => void;
  onAddAppointment: () => void;
}) {
  const visibleCategories = categories.filter((category) =>
    category !== "الفرائض",
  );

  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      {domain.key === "spirituality" ? (
        <View className="mb-4">
          <PrayerBoard
            entries={entries}
            date={today}
            onChange={onSetPrayerStatus}
            onClear={onClearPractice}
          />
        </View>
      ) : null}

      {visibleCategories.map((category, categoryIndex) => {
        const practices = getDomainPractices(domain.key).filter(
          (practice) =>
            practice.category === category && isPracticeDue(practice, today),
        );

        if (practices.length === 0) {
          return null;
        }

        const done = practices.filter((practice) =>
          isPracticeComplete(
            practice,
            entries[getPracticeEntryKey(today, practice.id)],
          ),
        ).length;

        return (
          <Animated.View
            key={category}
            entering={FadeInDown.delay(categoryIndex * 50).duration(420)}
          >
            <SectionCard
              title={category}
              subtitle={`${done}/${practices.length} مكتمل`}
              accentColor={domain.color}
              action={
                <View className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2 py-1">
                  <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                    {Math.round((done / practices.length) * 100)}%
                  </AppText>
                </View>
              }
            >
              <View className="mt-3 gap-2">
                {practices.map((practice) => (
                  <PracticeRow
                    key={practice.id}
                    practice={practice}
                    entry={entries[getPracticeEntryKey(today, practice.id)]}
                    accentColor={domain.color}
                    onChange={(value) => {
                      if (value <= 0) {
                        onClearPractice(practice.id);
                      } else {
                        onSetPracticeValue(practice.id, value);
                      }
                    }}
                    onToggle={() => onTogglePractice(practice.id)}
                  />
                ))}
              </View>
            </SectionCard>
          </Animated.View>
        );
      })}

      <SectionCard
        title="مهام اليوم"
        subtitle="التنفيذ المرتبط بهذه المساحة"
        accentColor={domain.color}
        action={
          <View className="flex-row gap-1.5">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إضافة مهمة"
              onPress={onAddTask}
              className="h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04]"
            >
              <Plus size={13} color={domain.color} />
            </Pressable>
          </View>
        }
      >
        {todayTasks.length > 0 ? (
          <View className="mt-3 gap-2">
            {todayTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                compact
                onToggle={() => onToggleTask(task.id)}
                onDelete={() => onDeleteTask(task.id, task.title)}
              />
            ))}
          </View>
        ) : (
          <View className="mt-3">
            <EmptyState
              icon={Check}
              title="لا مهام لهذه المساحة اليوم"
              body="حوّل نية صغيرة إلى مهمة قابلة للتنفيذ، ثم أكملها من هنا."
              actionLabel="أضف مهمة"
              onAction={onAddTask}
              accentColor={domain.color}
            />
          </View>
        )}
      </SectionCard>

      <SectionCard
        title="مواعيد اليوم"
        subtitle="الوقت المحجوز لهذه المساحة"
        accentColor={domain.color}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إضافة موعد"
            onPress={onAddAppointment}
            className="h-7 w-7 items-center justify-center rounded-lg bg-white/[0.04]"
          >
            <Plus size={13} color={domain.color} />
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
                  onDeleteAppointment(appointment.id, appointment.title)
                }
              />
            ))}
          </View>
        ) : (
          <View className="mt-3 flex-row items-center gap-2 rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.018] px-3 py-3">
            <Clock size={15} color={colors.faint} />
            <AppText variant="micro" color={colors.faint} className="flex-1">
              لا مواعيد اليوم. احجز وقتًا محميًا لهذه المساحة.
            </AppText>
          </View>
        )}
      </SectionCard>
    </Animated.View>
  );
}

function PlanPane({
  domain,
  today,
  tasks,
  appointments,
  planDate,
  onPlanDateChange,
  onAddTask,
  onAddAppointment,
  onToggleTask,
  onDeleteTask,
  onDeleteAppointment,
}: {
  domain: DomainDefinition;
  today: string;
  tasks: ReturnType<typeof useLifeOSStore.getState>["tasks"];
  appointments: ReturnType<typeof useLifeOSStore.getState>["appointments"];
  planDate: string;
  onPlanDateChange: (date: string) => void;
  onAddTask: (date: string) => void;
  onAddAppointment: (date: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string, title: string) => void;
  onDeleteAppointment: (appointmentId: string, title: string) => void;
}) {
  const priorityWeight: Record<string, number> = { high: 0, medium: 1, low: 2 };
  const upcoming = tasks
    .filter(
      (task) =>
        task.domain === domain.key && !task.done && task.dueDate >= today,
    )
    .sort((a, b) => {
      const byPriority =
        (priorityWeight[a.priority] ?? 2) - (priorityWeight[b.priority] ?? 2);
      return byPriority || a.dueDate.localeCompare(b.dueDate);
    })
    .slice(0, 6);

  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      <SectionCard
        title="أجندة الأسبوع"
        subtitle="وقت محمي لهذه المساحة"
        accentColor={domain.color}
      >
        <View className="mt-3">
          <WeekBoard
            tasks={tasks}
            appointments={appointments}
            selectedDate={planDate}
            onSelectDate={onPlanDateChange}
            accentColor={domain.color}
            domainFilter={domain.key}
            onAddTask={onAddTask}
            onAddAppointment={onAddAppointment}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
            onDeleteAppointment={onDeleteAppointment}
          />
        </View>
      </SectionCard>

      <SectionCard
        title="أولويات قادمة"
        subtitle="الأقرب والأثقل أولًا"
        accentColor={domain.color}
      >
        {upcoming.length > 0 ? (
          <View className="mt-3 gap-2">
            {upcoming.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                compact
                onToggle={() => onToggleTask(task.id)}
                onDelete={() => onDeleteTask(task.id, task.title)}
              />
            ))}
          </View>
        ) : (
          <View className="mt-3">
            <EmptyState
              icon={CalendarDays}
              title="لا أولويات قادمة"
              body="عندما تحدد المهمة التالية، لن يضيع الأسبوع في التفاصيل."
              actionLabel="أضف مهمة"
              onAction={() => onAddTask(planDate)}
              accentColor={domain.color}
            />
          </View>
        )}
      </SectionCard>
    </Animated.View>
  );
}

function GoalsPane({
  domain,
  goals,
  entries,
  tasks,
  onNewGoal,
  onToggleMilestone,
  onAddMilestone,
  onToggleDone,
  onDelete,
  onAdjustManual,
}: {
  domain: DomainDefinition;
  goals: ReturnType<typeof useLifeOSStore.getState>["goals"];
  entries: ReturnType<typeof useLifeOSStore.getState>["practiceEntries"];
  tasks: ReturnType<typeof useLifeOSStore.getState>["tasks"];
  onNewGoal: () => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onAddMilestone: (goalId: string, title: string) => void;
  onToggleDone: (goalId: string) => void;
  onDelete: (goalId: string, title: string) => void;
  onAdjustManual: (goalId: string, progress: number) => void;
}) {
  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      <SectionCard
        title="أهداف هذه المساحة"
        subtitle="ما الذي تريد أن يتغير؟"
        accentColor={domain.color}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="هدف جديد"
            onPress={onNewGoal}
            className="flex-row items-center gap-1 rounded-full px-2.5 py-1.5"
            style={{ backgroundColor: domain.softColor }}
          >
            <Plus size={12} color={domain.color} />
            <AppText variant="micro" color={domain.color} style={{ fontSize: 9 }}>
              هدف
            </AppText>
          </Pressable>
        }
      >
        {goals.length > 0 ? (
          <View className="mt-3 gap-3">
            {goals.map((goal) => {
              const progress = getGoalProgress(goal, entries, tasks);
              return (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  progress={progress}
                  accentColor={domain.color}
                  onToggleMilestone={(milestoneId) =>
                    onToggleMilestone(goal.id, milestoneId)
                  }
                  onAddMilestone={(title) => onAddMilestone(goal.id, title)}
                  onToggleDone={() => onToggleDone(goal.id)}
                  onDelete={() => onDelete(goal.id, goal.title)}
                  onAdjustManual={(delta) =>
                    onAdjustManual(goal.id, goal.manualProgress + delta)
                  }
                />
              );
            })}
          </View>
        ) : (
          <View className="mt-3">
            <EmptyState
              icon={Target}
              title="لا أهداف بعد"
              body="الهدف يحوّل الرغبة إلى اتجاه. ابدأ بهدف واحد صغير وقابل للقياس."
              actionLabel="أنشئ هدفك الأول"
              onAction={onNewGoal}
              accentColor={domain.color}
            />
          </View>
        )}
      </SectionCard>
    </Animated.View>
  );
}

function LogPane({
  domain,
  reportDays,
  logs,
  onNewLog,
  onDeleteLog,
}: {
  domain: DomainDefinition;
  reportDays: ReturnType<typeof buildDomainReport>["days"];
  logs: ReturnType<typeof useLifeOSStore.getState>["manualLogs"];
  onNewLog: () => void;
  onDeleteLog: (logId: string, title: string) => void;
}) {
  const activeDays = [...reportDays]
    .reverse()
    .filter((day) => day.hasEntries)
    .slice(0, 14);

  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      <SectionCard
        title="السجل اليدوي"
        subtitle="أثر خارج القوالب"
        accentColor={domain.color}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="سجل يدوي جديد"
            onPress={onNewLog}
            className="flex-row items-center gap-1 rounded-full px-2.5 py-1.5"
            style={{ backgroundColor: domain.softColor }}
          >
            <Plus size={12} color={domain.color} />
            <AppText variant="micro" color={domain.color} style={{ fontSize: 9 }}>
              سجل
            </AppText>
          </Pressable>
        }
      >
        {logs.length > 0 ? (
          <View className="mt-3 gap-2">
            {logs.slice(0, 30).map((log) => (
              <View
                key={log.id}
                className="rounded-2xl border border-white/[0.055] bg-white/[0.022] p-3"
              >
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1 items-start">
                    <AppText variant="bodyMedium" style={{ fontSize: 13 }}>
                      {log.title}
                    </AppText>
                    <AppText
                      variant="micro"
                      color={colors.faint}
                      className="mt-1"
                      style={{ fontSize: 9 }}
                    >
                      {formatArabicShortDate(fromDateKey(log.date))} · {log.value}{" "}
                      {log.unit}
                    </AppText>
                    {log.note ? (
                      <AppText
                        variant="micro"
                        color={colors.muted}
                        className="mt-1.5 leading-5"
                        style={{ fontSize: 10 }}
                      >
                        {log.note}
                      </AppText>
                    ) : null}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`حذف ${log.title}`}
                    hitSlop={8}
                    onPress={() => onDeleteLog(log.id, log.title)}
                    style={({ pressed }) => ({ opacity: pressed ? 0.55 : 0.7 })}
                  >
                    <Trash2 size={13} color={colors.faint} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="mt-3">
            <EmptyState
              icon={FileText}
              title="سجلك فارغ"
              body="سجّل إنجازًا صغيرًا لم يكن ضمن القائمة، أو أضف ملاحظة عن يومك."
              actionLabel="أضف سجلًا"
              onAction={onNewLog}
              accentColor={domain.color}
            />
          </View>
        )}
      </SectionCard>

      <SectionCard
        title="ذاكرة الاستمرار"
        subtitle="آخر الأيام التي سجّلت فيها"
        accentColor={domain.color}
      >
        {activeDays.length > 0 ? (
          <View className="mt-3 gap-2">
            {activeDays.map((day) => (
              <View
                key={day.date}
                className="flex-row items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5"
              >
                <View className="w-16 items-start">
                  <AppText variant="micro" color={colors.muted} style={{ fontSize: 9.5 }}>
                    {formatArabicShortDate(fromDateKey(day.date))}
                  </AppText>
                  <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
                    {day.completed}/{day.total}
                  </AppText>
                </View>
                <ProgressBar
                  value={day.score}
                  color={domain.color}
                  height={5}
                  className="flex-1"
                />
                <AppText
                  variant="micro"
                  color={domain.color}
                  style={{ fontSize: 9.5, width: 32, textAlign: "left" }}
                >
                  {day.score}%
                </AppText>
              </View>
            ))}
          </View>
        ) : (
          <View className="mt-3 flex-row items-center gap-2 rounded-2xl border border-dashed border-white/[0.08] px-3 py-4">
            <Clock size={15} color={colors.faint} />
            <AppText variant="micro" color={colors.faint} className="flex-1">
              سجّل ممارسة واحدة اليوم لتبدأ سلسلة الأيام.
            </AppText>
          </View>
        )}
      </SectionCard>
    </Animated.View>
  );
}

function ReportPane({
  domain,
  report,
  period,
  onPeriodChange,
  manualLogCount,
}: {
  domain: DomainDefinition;
  report: ReturnType<typeof buildDomainReport>;
  period: PeriodKey;
  onPeriodChange: (period: PeriodKey) => void;
  manualLogCount: number;
}) {
  const onTimeRate =
    report.prayer && report.prayer.logged > 0
      ? Math.round(
          ((report.prayer.onTime + report.prayer.congregation) /
            report.prayer.logged) *
            100,
        )
      : 0;
  const deltaPositive = report.scoreDelta >= 0;
  const DeltaIcon = deltaPositive ? TrendingUp : TrendingDown;

  const prayerSegments = report.prayer
    ? [
        {
          label: "جماعة",
          value: report.prayer.congregation,
          color: "#34D399",
        },
        { label: "في الوقت", value: report.prayer.onTime, color: "#10B981" },
        { label: "متأخرة", value: report.prayer.late, color: colors.amber },
        { label: "فائتة", value: report.prayer.missed, color: colors.rose },
      ]
    : [];

  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      <SectionCard
        title="لوحة التقارير"
        subtitle="الأرقام التي تصنع الوعي"
        accentColor={domain.color}
      >
        <SegmentedControl
          options={PERIOD_OPTIONS}
          value={period}
          onChange={onPeriodChange}
          accentColor={domain.color}
          className="mt-3"
        />

        <View className="mt-4 flex-row items-end justify-between">
          <View className="items-start">
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
              متوسط الالتزام في الفترة
            </AppText>
            <View className="flex-row items-end" style={{ direction: "ltr" }}>
              <AppText
                variant="display"
                color={domain.color}
                style={{ fontSize: 42, lineHeight: 48 }}
              >
                {report.averageScore}
              </AppText>
              <AppText
                variant="subtitle"
                color={domain.color}
                style={{ fontSize: 16, marginBottom: 7 }}
              >
                %
              </AppText>
            </View>
            <View
              className="mt-1 flex-row items-center gap-1 rounded-full px-2 py-1"
              style={{
                backgroundColor: deltaPositive
                  ? "rgba(16,185,129,0.10)"
                  : "rgba(244,63,94,0.10)",
              }}
            >
              <DeltaIcon
                size={11}
                color={deltaPositive ? colors.emeraldLight : colors.rose}
              />
              <AppText
                variant="micro"
                color={deltaPositive ? colors.emeraldLight : colors.rose}
                style={{ fontSize: 8 }}
              >
                {report.scoreDelta > 0 ? "+" : ""}
                {report.scoreDelta} نقطة عن الفترة السابقة
              </AppText>
            </View>
          </View>

          <View className="items-end gap-1.5">
            <View className="rounded-xl border border-white/[0.055] bg-white/[0.025] px-2.5 py-1.5">
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
                أفضل يوم
              </AppText>
              <AppText variant="bodyMedium" color={colors.amber} style={{ fontSize: 11.5 }}>
                {report.bestDay
                  ? `${report.bestDay.score}% · ${formatArabicShortDate(
                      fromDateKey(report.bestDay.date),
                    )}`
                  : "لا يوجد بعد"}
              </AppText>
            </View>
            <View className="rounded-xl border border-white/[0.055] bg-white/[0.025] px-2.5 py-1.5">
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
                أفضل سلسلة
              </AppText>
              <AppText variant="bodyMedium" color={colors.purple} style={{ fontSize: 11.5 }}>
                {report.bestStreak} يوم
              </AppText>
            </View>
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-white/[0.055] bg-white/[0.018] p-3">
          <View className="flex-row items-center justify-between">
            <View className="items-start">
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 9.5 }}>
                نبض الأيام
              </AppText>
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
                خط الاتجاه + المتوسط + نقطة تفاعلية
              </AppText>
            </View>
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
              اضغط على اليوم
            </AppText>
          </View>
          <View className="mt-2">
            <TrendChart days={report.days} accentColor={domain.color} />
          </View>
        </View>

        <View className="mt-3 flex-row flex-wrap justify-between gap-y-2">
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="أيام النشاط"
              value={`${report.activeDays}/${report.days.length}`}
              accentColor={colors.sky}
            />
          </View>
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="السلسلة الحالية"
              value={`${report.currentStreak} يوم`}
              accentColor={colors.purple}
            />
          </View>
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="إجمالي الإنجازات"
              value={`${report.totalEntries}`}
              accentColor={colors.emerald}
            />
          </View>
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="سجلات يدوية"
              value={`${manualLogCount}`}
              accentColor={colors.amber}
            />
          </View>
        </View>
      </SectionCard>

      <SectionCard
        title="إيقاع الأسبوع"
        subtitle="أي يوم يحمل طاقتك؟"
        accentColor={domain.color}
      >
        <View className="mt-3">
          <WeekdayRhythm
            averages={report.weekdayAverages}
            accentColor={domain.color}
          />
        </View>
        <AppText variant="micro" color={colors.faint} className="mt-2 leading-5" style={{ fontSize: 8.5 }}>
          يقرأ هذا الرسم متوسط أدائك في كل يوم من أيام الأسبوع خلال الفترة
          المحددة. استخدمه لتحريك المهام الثقيلة إلى يومك الأقوى.
        </AppText>
      </SectionCard>

      {report.prayer ? (
        <SectionCard
          title="حضور الصلاة"
          subtitle={`${report.prayer.logged} تسجيل في الفترة`}
          accentColor={domain.color}
        >
          <View className="mt-3 flex-row items-center gap-4">
            <DonutChart
              segments={prayerSegments}
              centerValue={`${onTimeRate}%`}
              centerLabel="في وقت أو جماعة"
            />
            <View className="flex-1 gap-2">
              {prayerSegments.map((segment) => {
                const percent =
                  report.prayer && report.prayer.logged > 0
                    ? Math.round((segment.value / report.prayer.logged) * 100)
                    : 0;
                return (
                  <View key={segment.label} className="flex-row items-center gap-2">
                    <View
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: segment.color }}
                    />
                    <AppText
                      variant="micro"
                      color={colors.muted}
                      className="flex-1"
                      style={{ fontSize: 9 }}
                    >
                      {segment.label}
                    </AppText>
                    <AppText
                      variant="micro"
                      color={segment.color}
                      style={{ fontSize: 9 }}
                    >
                      {segment.value} · {formatPercent(percent)}
                    </AppText>
                  </View>
                );
              })}
            </View>
          </View>
        </SectionCard>
      ) : null}

      <SectionCard
        title="تفصيل الممارسات"
        subtitle={`${report.totalEntries} إنجاز في الفترة${
          manualLogCount ? ` · ${manualLogCount} سجل يدوي` : ""
        }`}
        accentColor={domain.color}
      >
        {report.breakdown.length > 0 ? (
          <View className="mt-3 gap-3">
            {report.breakdown.slice(0, 8).map((item, index) => (
              <View
                key={item.practice.id}
                className="rounded-xl border border-white/[0.045] bg-white/[0.018] px-3 py-2.5"
              >
                <View className="flex-row items-center justify-between gap-2">
                  <View className="flex-1 flex-row items-center gap-2">
                    <View
                      className="h-5 w-5 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${domain.color}16` }}
                    >
                      <AppText
                        variant="micro"
                        color={domain.color}
                        style={{ fontSize: 8 }}
                      >
                        {index + 1}
                      </AppText>
                    </View>
                    <View className="flex-1 items-start">
                      <AppText
                        variant="micro"
                        color={colors.muted}
                        style={{ fontSize: 9.5 }}
                      >
                        {item.practice.title}
                      </AppText>
                      <AppText
                        variant="micro"
                        color={colors.faint}
                        style={{ fontSize: 7.5 }}
                      >
                        {item.practice.category}
                      </AppText>
                    </View>
                  </View>
                  <AppText variant="micro" color={domain.color} style={{ fontSize: 8.5 }}>
                    {item.loggedDays} يوم · {formatPercent(item.averagePercent)}
                  </AppText>
                </View>
                <ProgressBar
                  value={item.averagePercent}
                  color={domain.color}
                  height={4}
                  className="mt-2"
                />
              </View>
            ))}
          </View>
        ) : (
          <View className="mt-3 flex-row items-center gap-2 rounded-2xl border border-dashed border-white/[0.08] px-3 py-4">
            <Sparkles size={15} color={colors.faint} />
            <AppText variant="micro" color={colors.faint} className="flex-1">
              لا توجد بيانات كافية بعد. أول تسجيل سيصنع أول نقطة في التقرير.
            </AppText>
          </View>
        )}
      </SectionCard>
    </Animated.View>
  );
}