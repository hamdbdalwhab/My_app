import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";

type StatTileProps = {
  label: string;
  value: string;
  icon?: LucideIcon;
  accentColor?: string;
};

export function StatTile({
  label,
  value,
  icon: Icon,
  accentColor = colors.emerald,
}: StatTileProps) {
  return (
    <View className="flex-1 items-start rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3">
      <View className="flex-row items-center gap-1.5">
        {Icon ? <Icon size={13} color={accentColor} /> : null}
        <AppText variant="micro" color={colors.faint}>
          {label}
        </AppText>
      </View>
      <AppText
        variant="title"
        color={colors.text}
        className="mt-1"
        style={{ fontSize: 22, lineHeight: 28 }}
      >
        {value}
      </AppText>
    </View>
  );
}