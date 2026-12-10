import { BlurView } from "expo-blur";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  glowColor?: string;
  intensity?: number;
  style?: StyleProp<ViewStyle>;
};

export function GlassCard({
  children,
  className = "",
  contentClassName = "",
  glowColor,
  intensity = 28,
  style,
}: GlassCardProps) {
  return (
    <View
      className={`overflow-hidden rounded-[28px] border border-white/10 bg-[#111827]/70 ${className}`}
      style={[styles.card, style]}
    >
      <BlurView
        intensity={intensity}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.tint]}
      />
      {glowColor ? (
        <View
          pointerEvents="none"
          style={[styles.glow, { backgroundColor: glowColor }]}
        />
      ) : null}
      <View className={`relative ${contentClassName}`}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.10)",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 9,
  },
  tint: {
    backgroundColor: "rgba(17, 24, 39, 0.58)",
  },
  glow: {
    position: "absolute",
    top: -96,
    right: -82,
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.16,
  },
});
