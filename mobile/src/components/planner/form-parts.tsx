import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import {
  DOMAINS,
  type DomainKey,
} from "@/constants/domains";
import { colors } from "@/constants/theme";
import {
  addDays,
  ARABIC_WEEKDAY_INITIALS,
  startOfDay,
  toDateKey,
} from "@/lib/date";
import { AppText } from "@/components/ui/app-text";

export function FormLabel({
  children,
  color = colors.faint,
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <AppText variant="micro" color={color} style={{ fontSize: 9.5 }}>
      {children}
    </AppText>
  );
}

export function DomainPicker({
  value,
  onChange,
  accentColor,
}: {
  value: DomainKey;
  onChange: (domain: DomainKey) => void;
  accentColor?: string;
}) {
  return (
    <View className="mt-2 flex-row flex-wrap justify-between gap-y-2">
      {DOMAINS.map((domain) => {
        const selected = domain.key === value;
        const Icon = domain.icon;
        return (
          <Pressable
            key={domain.key}
            accessibilityRole="button"
            accessibilityLabel={domain.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(domain.key)}
            className="flex-row items-center justify-center gap-1 rounded-xl border px-1.5 py-2"
            style={{
              width: "31.8%",
              borderColor: selected ? domain.color : "rgba(255,255,255,0.07)",
              backgroundColor: selected
                ? domain.softColor
                : "rgba(255,255,255,0.022)",
            }}
          >
            <Icon size={12} color={selected ? domain.color : colors.faint} />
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
  );
}

export function DateStrip({
  value,
  onChange,
  days = 7,
  accentColor = colors.emerald,
}: {
  value: string;
  onChange: (date: string) => void;
  days?: number;
  accentColor?: string;
}) {
  const start = startOfDay(new Date());
  const dates = Array.from({ length: days }, (_, index) => addDays(start, index));

  return (
    <View className="mt-2 flex-row gap-1">
      {dates.map((date) => {
        const key = toDateKey(date);
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={key}
            accessibilityState={{ selected }}
            onPress={() => onChange(key)}
            className="flex-1 items-center rounded-xl border py-2"
            style={{
              borderColor: selected ? accentColor : "rgba(255,255,255,0.07)",
              backgroundColor: selected
                ? `${accentColor}18`
                : "rgba(255,255,255,0.022)",
            }}
          >
            <AppText
              variant="micro"
              color={selected ? accentColor : colors.faint}
              style={{ fontSize: 8.5 }}
            >
              {ARABIC_WEEKDAY_INITIALS[date.getDay()]}
            </AppText>
            <AppText
              variant="bodyMedium"
              color={selected ? accentColor : colors.muted}
              style={{ fontSize: 12 }}
            >
              {date.getDate()}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  accentColor = colors.emerald,
}: {
  options: readonly { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accentColor?: string;
}) {
  return (
    <View className="mt-2 flex-row flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.key)}
            className="rounded-full border px-3 py-2"
            style={{
              borderColor: selected ? accentColor : "rgba(255,255,255,0.07)",
              backgroundColor: selected
                ? `${accentColor}18`
                : "rgba(255,255,255,0.022)",
            }}
          >
            <AppText
              variant="micro"
              color={selected ? accentColor : colors.muted}
              style={{ fontSize: 9.5 }}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}