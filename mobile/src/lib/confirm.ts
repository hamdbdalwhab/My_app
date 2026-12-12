import { Alert, Platform } from "react-native";

type ConfirmDestructiveOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
};

/**
 * Native uses a system alert; React Native Web's Alert is a no-op, so the web
 * build falls back to the browser confirmation dialog to keep destructive
 * actions working in the review environment.
 */
export function notify(title: string, message: string) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.alert(`${title}\n\n${message}`);
    }
    return;
  }

  Alert.alert(title, message);
}

export function confirmDestructive({
  title,
  message,
  confirmLabel = "حذف",
  cancelLabel = "إلغاء",
  onConfirm,
}: ConfirmDestructiveOptions) {
  if (Platform.OS === "web") {
    if (
      typeof window !== "undefined" &&
      window.confirm(`${title}\n\n${message}`)
    ) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: cancelLabel, style: "cancel" },
    { text: confirmLabel, style: "destructive", onPress: onConfirm },
  ]);
}
