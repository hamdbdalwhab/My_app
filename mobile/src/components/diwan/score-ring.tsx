import { useEffect, useId } from "react";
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
  color?: string;
  secondaryColor?: string;
  label?: string;
  compact?: boolean;
};

export function ScoreRing({
  score,
  size = 190,
  strokeWidth = 13,
  color = colors.emerald,
  secondaryColor = colors.cyan,
  label = "درجة الحياة",
  compact = false,
}: ScoreRingProps) {
  const gradientId = `scoreGradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference * (1 - Math.min(Math.max(score, 0), 100) / 100);
  const pulse = useSharedValue(0);
  const numberSize = Math.max(14, Math.round(size * (compact ? 0.32 : 0.305)));
  const unitSize = Math.max(9, Math.round(size * 0.085));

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
      accessibilityLabel={`${label} ${score} بالمئة`}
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
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            shadowColor: color,
          },
          glowStyle,
        ]}
      />
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinearGradient
            id={gradientId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor={color} />
            <Stop offset="55%" stopColor={secondaryColor} />
            <Stop offset="100%" stopColor={color} />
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
          stroke={`${color}29`}
          strokeWidth={strokeWidth + (compact ? 5 : 9)}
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
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>

      <View className="items-center">
        <View
          className="flex-row items-end"
          style={{ direction: "ltr" }}
        >
          <AppText
            variant="display"
            color={color}
            style={{ fontSize: numberSize, lineHeight: numberSize + 6 }}
          >
            {Math.round(score)}
          </AppText>
          <AppText
            variant="subtitle"
            color={color}
            style={{ fontSize: unitSize + 6, marginBottom: compact ? 4 : 9 }}
          >
            %
          </AppText>
        </View>
        <AppText
          variant="micro"
          color={colors.muted}
          style={{ marginTop: compact ? -2 : -4, fontSize: compact ? 7.5 : 10 }}
        >
          {label}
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
