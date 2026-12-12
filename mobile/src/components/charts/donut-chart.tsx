import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";

export type DonutSegment = {
  label: string;
  value: number;
  color: string;
};

type DonutChartProps = {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centerValue: string;
  centerLabel: string;
};

export function DonutChart({
  segments,
  size = 120,
  thickness = 12,
  centerValue,
  centerLabel,
}: DonutChartProps) {
  const radius = (size - thickness) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  let accumulated = 0;

  return (
    <View
      accessible
      accessibilityLabel={`${centerLabel}: ${centerValue}`}
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={thickness}
          fill="transparent"
        />
        {total > 0
          ? segments.map((segment) => {
              const value = Math.max(0, segment.value);
              if (value === 0) {
                return null;
              }
              const length = (value / total) * circumference;
              const dash = Math.max(0, length - 2);
              const offset = (accumulated / total) * circumference;
              accumulated += value;
              return (
                <Circle
                  key={segment.label}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={segment.color}
                  strokeWidth={thickness}
                  fill="transparent"
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${center} ${center})`}
                />
              );
            })
          : null}
      </Svg>

      <View className="items-center">
        <AppText
          variant="title"
          color={colors.text}
          style={{ fontSize: size * 0.21, lineHeight: size * 0.25 }}
        >
          {centerValue}
        </AppText>
        <AppText
          variant="micro"
          color={colors.faint}
          style={{ fontSize: 8.5, marginTop: -1 }}
        >
          {centerLabel}
        </AppText>
      </View>
    </View>
  );
}
