import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";
import { GlassCard } from "@/components/ui/glass-card";
import { IconButton } from "@/components/ui/icon-button";

type ScreenHeaderProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  accentColor?: string;
  actionIcon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
};

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  accentColor = colors.emerald,
  actionIcon,
  actionLabel,
  onAction,
}: ScreenHeaderProps) {
  return (
    <GlassCard
      className="mb-5"
      contentClassName="p-4"
      glowColor={accentColor}
      intensity={32}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <LinearGradient
            colors={[accentColor, colors.sky]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.brandMark}
          >
            <AppText variant="title" color="#04140F" style={styles.brandLetter}>
              ح
            </AppText>
          </LinearGradient>
          <View className="items-start">
            <AppText variant="micro" color={accentColor} style={styles.eyebrow}>
              {eyebrow}
            </AppText>
            <AppText variant="title" className="mt-0.5">
              {title}
            </AppText>
          </View>
        </View>

        {actionIcon && onAction ? (
          <IconButton
            icon={actionIcon}
            label={actionLabel ?? "إجراء"}
            onPress={onAction}
            color={accentColor}
          />
        ) : (
          <View style={styles.headerHalo}>
            <View style={[styles.haloDot, { backgroundColor: accentColor }]} />
          </View>
        )}
      </View>

      {subtitle ? (
        <View className="mt-3 items-start border-t border-white/5 pt-3">
          <AppText variant="caption" color={colors.muted}>
            {subtitle}
          </AppText>
        </View>
      ) : null}

      <LinearGradient
        colors={[`${accentColor}66`, "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.accentLine}
      />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  brandMark: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.emerald,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  brandLetter: {
    lineHeight: 38,
    fontFamily: "Tajawal_700Bold",
  },
  eyebrow: {
    letterSpacing: 1.2,
  },
  accentLine: {
    position: "absolute",
    bottom: 0,
    right: 20,
    left: 20,
    height: StyleSheet.hairlineWidth,
  },
  headerHalo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  haloDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
