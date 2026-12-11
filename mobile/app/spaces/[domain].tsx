import { LinearGradient } from "expo-linear-gradient";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react-native";
import { useMemo, useState, type ReactNode } from "react";
import { Alert, Pressable, View } from "react-native";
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
import {
  formatArabicDate,
  formatArabicShortDate,
  fromDateKey,
  toDateKey,
} from "@/lib/date";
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
import { DomainReportChart } from "@/components/reports/domain-report-chart";
import { AppointmentRow } from "@/components/planner/appointment-row";
import { TaskRow } from "@/components/planner/task-row";

type TabKey = "today" | "goals" | "log" | "report";
type PeriodKey = "7" | "30" | "90";

const TAB_OPTIONS = [
  { key: "today", label: "اليوم", icon: Calendar },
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
    Alert.alert("حذف المهمة", `هل تريد حذف «${title}»؟`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => deleteTask(taskId),
      },
    ]);
  };

  const promptDeleteGoal = (goalId: string, title: string) => {
    Alert.alert("حذف الهدف", `هل تريد حذف هدف «${title}»؟`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => deleteGoal(goalId),
      },
    ]);
  };

  const promptDeleteLog = (logId: string, title: string) => {
    Alert.alert("حذف السجل", `هل تريد حذف «${title}»؟`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => deleteManualLog(logId),
      },
    ]);
  };

  const requiredLabel = `${progress.requiredCompleted}/${progress.requiredTotal}`;
  const optionalLabel = `${progress.optionalCompleted}/${progress.optionalTotal}`;
  const Icon = domain.icon;

  return (
    <Screen
      withTabBar={false}
      header={
        <ScreenHeader
          eyebrow={`${domain.label} • مساحة عمل حقيقية`}
          title={domain.label}
          subtitle={`${formatArabicDate(new Date())} · ${requiredLabel} أساسي · ${optionalLabel} سنة`}
          accentColor={domain.color}
          actionIcon={ChevronRight}
          actionLabel="رجوع"
          onAction={goBack}
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(480)}>
        <GlassCard
          className="mb-4"
          contentClassName="p-5"
          glowColor={domain.color}
          intensity={30}
        >
          <View className="flex-row items-center gap-4">
            <LinearGradient
              colors={domain.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 68,
                height: 68,
                borderRadius: 23,
                alignItems: "center",
                justifyContent: "center",
                shadowColor: domain.color,
                shadowOpacity: 0.35,
                shadowRadius: 18,
                shadowOffset: { width: 0, height: 9 },
              }}
            >
              <Icon size={29} color="#F8FAFC" strokeWidth={1.9} />
            </LinearGradient>
            <View className="flex-1 items-start">
              <AppText variant="micro" color={domain.color}>
                نبض اليوم المحسوب
              </AppText>
              <View className="flex-row items-end">
                <AppText
                  variant="display"
                  color={domain.color}
                  style={{ fontSize: 48, lineHeight: 54 }}
                >
                  {progress.score}
                </AppText>
                <AppText
                  variant="subtitle"
                  color={domain.color}
                  style={{ marginBottom: 7 }}
                >
                  %
                </AppText>
              </View>
              <AppText variant="micro" color={colors.faint}>
                {progress.completed}/{progress.total || "—"} عناصر اليوم
              </AppText>
            </View>
          </View>

          <ProgressBar
            value={progress.score}
            color={domain.color}
            height={7}
            className="mt-4"
          />

          <View className="mt-3 flex-row gap-2">
            <View className="flex-1 rounded-xl border border-white/[0.055] bg-white/[0.025] px-3 py-2">
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
                الأساسيات
              </AppText>
              <AppText variant="bodyMedium" color={domain.color} style={{ fontSize: 12 }}>
                {requiredLabel}
              </AppText>
            </View>
            <View className="flex-1 rounded-xl border border-white/[0.055] bg-white/[0.025] px-3 py-2">
              <AppText variant="micro" color={colors.faint} style={{ fontSize: 9 }}>
                السنن والإضافات
              </AppText>
              <AppText variant="bodyMedium" color={colors.amber} style={{ fontSize: 12 }}>
                {optionalLabel}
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
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(480)}>
        <SegmentedControl
          options={TAB_OPTIONS}
          value={tab}
          onChange={setTab}
          accentColor={domain.color}
          className="mb-4"
        />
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
          onDeleteAppointment={(appointmentId, title) => {
            Alert.alert("حذف الموعد", `هل تريد حذف «${title}»؟`, [
              { text: "إلغاء", style: "cancel" },
              {
                text: "حذف",
                style: "destructive",
                onPress: () => deleteAppointment(appointmentId),
              },
            ]);
          }}
          onOpenPlanner={(mode) =>
            router.push(`/plan?new=${mode}&domain=${domain.key}`)
          }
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
  onOpenPlanner,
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
  onOpenPlanner: (mode: "task" | "appointment") => void;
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
              onPress={() => onOpenPlanner("task")}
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
              onAction={() => onOpenPlanner("task")}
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
            onPress={() => onOpenPlanner("appointment")}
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

  return (
    <Animated.View entering={FadeInDown.duration(420)}>
      <SectionCard
        title="التقارير"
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

        <View className="mt-3 flex-row flex-wrap gap-2">
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="متوسط الالتزام"
              value={`${report.averageScore}%`}
              accentColor={domain.color}
            />
          </View>
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="أفضل يوم"
              value={`${report.bestScore}%`}
              accentColor={colors.amber}
            />
          </View>
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="أيام النشاط"
              value={`${report.activeDays}/${report.days.length}`}
              accentColor={colors.sky}
            />
          </View>
          <View style={{ width: "48.5%" }}>
            <StatTile
              label="سلسلة متصلة"
              value={`${report.currentStreak} يوم`}
              accentColor={colors.purple}
            />
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-white/[0.055] bg-white/[0.018] p-3">
          <View className="flex-row items-center justify-between">
            <AppText variant="micro" color={colors.muted} style={{ fontSize: 9.5 }}>
              نبض الأيام
            </AppText>
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
              اضغط على عمود لعرض تفاصيله
            </AppText>
          </View>
          <View className="mt-2">
            <DomainReportChart days={report.days} accentColor={domain.color} />
          </View>
        </View>
      </SectionCard>

      {report.prayer ? (
        <SectionCard
          title="حضور الصلاة"
          subtitle={`${report.prayer.logged} تسجيل في الفترة`}
          accentColor={domain.color}
        >
          <View className="mt-3 flex-row items-center gap-3">
            <View className="items-center rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-3">
              <AppText variant="title" color={domain.color} style={{ fontSize: 28 }}>
                {onTimeRate}%
              </AppText>
              <AppText variant="micro" color={colors.muted} style={{ fontSize: 8.5 }}>
                في الوقت أو جماعة
              </AppText>
            </View>
            <View className="flex-1 flex-row flex-wrap gap-2">
              {[
                { label: "جماعة", value: report.prayer.congregation, color: "#34D399" },
                { label: "في الوقت", value: report.prayer.onTime, color: "#10B981" },
                { label: "متأخرة", value: report.prayer.late, color: colors.amber },
                { label: "فائتة", value: report.prayer.missed, color: colors.rose },
              ].map((item) => (
                <View
                  key={item.label}
                  className="rounded-xl border border-white/[0.055] bg-white/[0.025] px-2.5 py-1.5"
                >
                  <AppText variant="micro" color={item.color} style={{ fontSize: 9 }}>
                    {item.value} {item.label}
                  </AppText>
                </View>
              ))}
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
            {report.breakdown.slice(0, 10).map((item) => (
              <View key={item.practice.id}>
                <View className="flex-row items-center justify-between">
                  <AppText variant="micro" color={colors.muted} style={{ fontSize: 9.5 }}>
                    {item.practice.title}
                  </AppText>
                  <AppText variant="micro" color={domain.color} style={{ fontSize: 9 }}>
                    {item.loggedDays} يوم · {item.averagePercent}%
                  </AppText>
                </View>
                <ProgressBar
                  value={item.averagePercent}
                  color={domain.color}
                  height={4}
                  className="mt-1.5"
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