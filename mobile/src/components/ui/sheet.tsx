import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";
import { IconButton } from "@/components/ui/icon-button";

type SheetProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  accentColor?: string;
};

export function Sheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  accentColor = colors.emerald,
}: SheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إغلاق النافذة"
          onPress={onClose}
          className="absolute inset-0 bg-black/70"
        />
        <View
          className="max-h-[92%] overflow-hidden rounded-t-[32px] border border-white/10 bg-[#0B1020]"
          style={{ paddingBottom: Math.max(insets.bottom, 18) }}
        >
          <View className="flex-row items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <View className="flex-1 items-start">
              <AppText variant="micro" color={accentColor}>
                إضافة إلى حياتك
              </AppText>
              <AppText variant="heading" className="mt-0.5">
                {title}
              </AppText>
              {subtitle ? (
                <AppText variant="micro" color={colors.muted} className="mt-1">
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            <IconButton
              icon={X}
              label="إغلاق"
              onPress={onClose}
              color={colors.muted}
            />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 20, gap: 16 }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}