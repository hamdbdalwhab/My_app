import * as Haptics from "expo-haptics";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, View } from "react-native";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";

export type SegmentOption<T extends string> = {
  key: T;
  label: string;
  icon?: LucideIcon;
};

type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accentColor?: string;
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accentColor = colors.emerald,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <View
      className={`flex-row rounded-2xl border border-white/[0.07] bg-white/[0.025] p-1 ${className}`}
    >
      {options.map((option) => {
        const selected = option.key === value;
        const Icon = option.icon;

        return (
          <Pressable
            key={option.key}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => {
              void Haptics.selectionAsync();
              onChange(option.key);
            }}
            className="flex-1 flex-row items-center justify-center gap-1 rounded-xl px-2 py-2.5"
            style={({ pressed }) => ({
              opacity: pressed ? 0.72 : 1,
              backgroundColor: selected
                ? `${accentColor}1F`
                : "transparent",
              borderWidth: selected ? 1 : 0,
              borderColor: selected ? `${accentColor}44` : "transparent",
            })}
          >
            {Icon ? (
              <Icon
                size={13}
                color={selected ? accentColor : colors.faint}
                strokeWidth={selected ? 2.3 : 1.9}
              />
            ) : null}
            <AppText
              variant="micro"
              color={selected ? accentColor : colors.muted}
              style={{ fontSize: 10.5 }}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}