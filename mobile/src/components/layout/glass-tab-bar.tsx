import type { BottomTabBarProps } from "expo-router/tabs";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  CalendarClock,
  LayoutDashboard,
  LayoutGrid,
  User,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";
import { MagicOrb } from "@/components/layout/magic-orb";

type TabMeta = {
  label: string;
  icon: LucideIcon;
};

const TAB_META: Record<string, TabMeta> = {
  index: { label: "الديوان", icon: LayoutDashboard },
  spaces: { label: "المساحات", icon: LayoutGrid },
  plan: { label: "المخطط", icon: CalendarClock },
  profile: { label: "الملف", icon: User },
};

type TabButtonProps = {
  label: string;
  icon: LucideIcon;
  focused: boolean;
  onPress: () => void;
};

function TabButton({ label, icon: Icon, focused, onPress }: TabButtonProps) {
  const focus = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    focus.value = withTiming(focused ? 1 : 0, { duration: 220 });
  }, [focus, focused]);

  const iconStyle = useAnimatedStyle(() => ({
    opacity: 0.62 + focus.value * 0.38,
    transform: [{ scale: 0.94 + focus.value * 0.06 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      className="flex-1 items-center justify-center"
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
    >
      <Animated.View style={[{ alignItems: "center" }, iconStyle]}>
        <View
          style={[styles.iconPill, focused ? styles.iconPillActive : undefined]}
        >
          <Icon
            size={21}
            color={focused ? colors.emeraldLight : colors.faint}
            strokeWidth={focused ? 2.35 : 1.9}
          />
        </View>
        <AppText
          variant="micro"
          color={focused ? colors.emeraldLight : colors.faint}
          style={styles.tabLabel}
        >
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

export function GlassTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const renderTab = (name: string) => {
    const route = state.routes.find((item) => item.name === name);
    if (!route) {
      return <View key={name} className="flex-1" />;
    }

    const index = state.routes.findIndex((item) => item.key === route.key);
    const focused = state.index === index;
    const meta = TAB_META[route.name];

    if (!meta) {
      return <View key={name} className="flex-1" />;
    }

    return (
      <TabButton
        key={route.key}
        label={meta.label}
        icon={meta.icon}
        focused={focused}
        onPress={() => {
          if (!focused) {
            navigateToTab(route.key);
          }
        }}
      />
    );
  };

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
    >
      <View className="mx-4" style={styles.shell}>
        <View className="absolute inset-0 overflow-hidden rounded-[30px]">
          <BlurView
            intensity={46}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, styles.tint]} />
          <LinearGradient
            colors={[
              "rgba(255,255,255,0.11)",
              "rgba(255,255,255,0.015)",
              "rgba(16,185,129,0.08)",
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </View>

        <View className="flex-row items-center px-2 py-2">
          {renderTab("index")}
          {renderTab("spaces")}
          <MagicOrb onPress={() => router.push("/magic")} />
          {renderTab("plan")}
          {renderTab("profile")}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.14)",
    backgroundColor: "rgba(11, 16, 32, 0.84)",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.44,
    shadowRadius: 30,
    elevation: 18,
  },
  tint: {
    backgroundColor: "rgba(11, 16, 32, 0.72)",
  },
  iconPill: {
    width: 44,
    height: 30,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  iconPillActive: {
    backgroundColor: "rgba(16, 185, 129, 0.13)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(110, 231, 183, 0.22)",
  },
  tabLabel: {
    marginTop: 1,
    fontSize: 9,
    lineHeight: 12,
  },
});
