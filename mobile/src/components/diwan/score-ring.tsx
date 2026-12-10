import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from "react-native-svg";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";

type ScoreRingProps = {
  score: number;
  size?: number;
  strokeWidth?: number;
};

export function ScoreRing({
  score,
  size = 190,
  strokeWidth = 13,
}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference * (1 - Math.min(Math.max(score, 0), 100) / 100);
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [pulse]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.18 + pulse.value * 0.12,
    transform: [{ scale: 0.96 + pulse.value * 0.06 }],
  }));

  return (
    <View
      accessible
      accessibilityLabel={`درجة الحياة ${score} بالمئة`}
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Animated.View
        style={[
          styles.glow,
          { width: size, height: size, borderRadius: size / 2 },
          glowStyle,
        ]}
      />
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinearGradient
            id="scoreGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={colors.emerald} />
            <Stop offset="55%" stopColor="#34D399" />
            <Stop offset="100%" stopColor={colors.cyan} />
          </SvgLinearGradient>
        </Defs>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(255, 255, 255, 0.06)"
          strokeWidth={strokeWidth}
          fill="transparent"
          transform={`rotate(-90 ${center} ${center})`}
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(16, 185, 129, 0.16)"
          strokeWidth={strokeWidth + 9}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="url(#scoreGradient)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>

      <View className="items-center">
        <View className="flex-row items-end">
          <AppText
            variant="display"
            color={colors.emeraldLight}
            style={{ fontSize: 58, lineHeight: 64 }}
          >
            {Math.round(score)}
          </AppText>
          <AppText
            variant="subtitle"
            color={colors.emeraldLight}
            style={{ marginBottom: 9 }}
          >
            %
          </AppText>
        </View>
        <AppText variant="micro" color={colors.muted} style={{ marginTop: -4 }}>
          درجة الحياة
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: "absolute",
    backgroundColor: colors.emerald,
    shadowColor: colors.emerald,
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 14,
  },
});
