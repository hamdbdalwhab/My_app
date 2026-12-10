import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Plus } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";

type MagicOrbProps = {
  onPress: () => void;
};

export function MagicOrb({ onPress }: MagicOrbProps) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [pulse]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.24 + pulse.value * 0.22,
    transform: [{ scale: 1 + pulse.value * 0.18 }],
  }));

  return (
    <View className="flex-1 items-center" style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="إضافة سريعة"
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onPress();
        }}
        style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
      >
        <Animated.View pointerEvents="none" style={[styles.halo, haloStyle]} />
        <View style={styles.ring}>
          <LinearGradient
            colors={[colors.emerald, "#34D399", colors.sky]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.orb}
          >
            <Plus size={29} color="#03130E" strokeWidth={2.5} />
          </LinearGradient>
        </View>
      </Pressable>
      <AppText variant="micro" color={colors.emeraldLight} style={styles.label}>
        إضافة
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: -34,
    height: 82,
    justifyContent: "flex-start",
  },
  halo: {
    position: "absolute",
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: 39,
    backgroundColor: colors.emerald,
  },
  ring: {
    width: 62,
    height: 62,
    borderRadius: 31,
    padding: 3,
    backgroundColor: "rgba(7, 11, 20, 0.92)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255, 255, 255, 0.26)",
    shadowColor: colors.emerald,
    shadowOpacity: 0.55,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  orb: {
    flex: 1,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    marginTop: 2,
    fontSize: 9,
    lineHeight: 13,
  },
});
