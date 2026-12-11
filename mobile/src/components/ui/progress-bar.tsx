import { View } from "react-native";

import { colors } from "@/constants/theme";

type ProgressBarProps = {
  value: number;
  color?: string;
  height?: number;
  className?: string;
};

export function ProgressBar({
  value,
  color = colors.emerald,
  height = 6,
  className = "",
}: ProgressBarProps) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <View
      className={`overflow-hidden rounded-full bg-white/[0.06] ${className}`}
      style={{ height }}
    >
      <View
        className="h-full rounded-full"
        style={{
          width: `${safeValue}%`,
          backgroundColor: color,
        }}
      />
    </View>
  );
}