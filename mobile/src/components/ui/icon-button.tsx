import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { Pressable } from "react-native";

import { colors } from "@/constants/theme";

type IconButtonProps = {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  color?: string;
  className?: string;
};

export function IconButton({
  icon: Icon,
  label,
  onPress,
  color = colors.text,
  className = "",
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      className={`h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 ${className}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.68 : 1 })}
    >
      <Icon size={20} color={color} strokeWidth={2} />
    </Pressable>
  );
}
