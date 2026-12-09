export const PRIORITY_LABELS: Record<string, string> = {
  high: "أولوية عالية",
  medium: "أولوية متوسطة",
  low: "أولوية منخفضة",
};

export const GOAL_STATUS_LABELS: Record<string, string> = {
  active: "نشط",
  paused: "متوقف",
  completed: "مكتمل",
};

export const TASK_STATUS_LABELS: Record<string, string> = {
  todo: "قيد الإنجاز",
  done: "مكتملة",
};

export const MEMORY_TYPE_LABELS: Record<string, string> = {
  onboarding: "بداية",
  goal_created: "هدف جديد",
  goal_completed: "إنجاز هدف",
  task_completed: "إنجاز مهمة",
  note: "ذكرى",
  preferences_updated: "تحديث المساحة",
};

export function priorityLabel(priority: string): string {
  return PRIORITY_LABELS[priority] ?? "أولوية متوسطة";
}

export function goalStatusLabel(status: string): string {
  return GOAL_STATUS_LABELS[status] ?? status;
}

export function memoryTypeLabel(type: string): string {
  return MEMORY_TYPE_LABELS[type] ?? "ذكرى";
}
