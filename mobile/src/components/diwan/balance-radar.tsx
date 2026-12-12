import { useMemo } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Polygon,
  Stop,
} from "react-native-svg";

import { DOMAINS, type DomainKey } from "@/constants/domains";
import { colors } from "@/constants/theme";
import { AppText } from "@/components/ui/app-text";

type BalanceRadarProps = {
  scores: Record<DomainKey, number>;
};

type RadarPoint = {
  x: number;
  y: number;
};

const GRID_LEVELS = [0.25, 0.5, 0.75, 1] as const;

function pointAt(
  centerX: number,
  centerY: number,
  radius: number,
  angle: number,
): RadarPoint {
  return {
    x: centerX + Math.cos(angle) * radius,
    y: centerY + Math.sin(angle) * radius,
  };
}

function polygonFor(
  centerX: number,
  centerY: number,
  radius: number,
  scores: readonly number[],
): string {
  return scores
    .map((score, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / scores.length;
      const point = pointAt(
        centerX,
        centerY,
        radius * (Math.max(0, Math.min(100, score)) / 100),
        angle,
      );
      return `${point.x},${point.y}`;
    })
    .join(" ");
}

export function BalanceRadar({ scores }: BalanceRadarProps) {
  const { width } = useWindowDimensions();
  const chartWidth = Math.min(Math.max(width - 62, 250), 346);
  const chartHeight = chartWidth + 26;
  const centerX = chartWidth / 2;
  const centerY = chartHeight / 2;
  const radius = chartWidth * 0.265;
  const labelRadius = radius + chartWidth * 0.118;
  const labelWidth = 56;
  const values = useMemo(
    () => DOMAINS.map((domain) => scores[domain.key] ?? 0),
    [scores],
  );

  const radarPoints = useMemo(
    () => polygonFor(centerX, centerY, radius, values),
    [centerX, centerY, radius, values],
  );

  const labels = useMemo(
    () =>
      DOMAINS.map((domain, index) => {
        const angle = -Math.PI / 2 + (index * Math.PI * 2) / DOMAINS.length;
        const point = pointAt(centerX, centerY, labelRadius, angle);
        const left = Math.max(
          0,
          Math.min(chartWidth - labelWidth, point.x - labelWidth / 2),
        );
        const top = Math.max(0, point.y - 17);

        return { domain, left, top, width: labelWidth };
      }),
    [centerX, centerY, chartWidth, labelRadius],
  );

  return (
    <View
      accessible
      accessibilityLabel={`رادار التوازن بين ${DOMAINS.length} مجالات في الحياة`}
      style={{
        width: chartWidth,
        height: chartHeight,
        alignSelf: "center",
      }}
    >
      <View style={StyleSheet.absoluteFill}>
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <SvgLinearGradient
              id="radarFill"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={colors.emerald} stopOpacity="0.42" />
              <Stop offset="55%" stopColor={colors.sky} stopOpacity="0.25" />
              <Stop
                offset="100%"
                stopColor={colors.emerald}
                stopOpacity="0.12"
              />
            </SvgLinearGradient>
          </Defs>

          <Circle
            cx={centerX}
            cy={centerY}
            r={radius * 1.12}
            fill="rgba(16, 185, 129, 0.035)"
            stroke="rgba(255, 255, 255, 0.035)"
            strokeWidth={1}
          />

          {GRID_LEVELS.map((level) => (
            <Polygon
              key={level}
              points={polygonFor(
                centerX,
                centerY,
                radius * level,
                DOMAINS.map(() => 100),
              )}
              fill="transparent"
              stroke={
                level === 1
                  ? "rgba(255, 255, 255, 0.13)"
                  : "rgba(255, 255, 255, 0.07)"
              }
              strokeWidth={level === 1 ? 1.2 : 1}
            />
          ))}

          <G>
            {DOMAINS.map((domain, index) => {
              const angle =
                -Math.PI / 2 + (index * Math.PI * 2) / DOMAINS.length;
              const outer = pointAt(centerX, centerY, radius, angle);
              return (
                <Line
                  key={domain.key}
                  x1={centerX}
                  y1={centerY}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth={1}
                  strokeDasharray="3 5"
                />
              );
            })}
          </G>

          <Polygon
            points={radarPoints}
            fill="url(#radarFill)"
            stroke={colors.emeraldLight}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          {DOMAINS.map((domain, index) => {
            const angle = -Math.PI / 2 + (index * Math.PI * 2) / DOMAINS.length;
            const point = pointAt(
              centerX,
              centerY,
              radius * ((scores[domain.key] ?? 0) / 100),
              angle,
            );

            return (
              <G key={domain.key}>
                <Circle
                  cx={point.x}
                  cy={point.y}
                  r={5.5}
                  fill={domain.color}
                  fillOpacity={0.18}
                />
                <Circle
                  cx={point.x}
                  cy={point.y}
                  r={2.8}
                  fill={domain.color}
                  stroke="rgba(7, 11, 20, 0.9)"
                  strokeWidth={1}
                />
              </G>
            );
          })}
        </Svg>
      </View>

      {labels.map(({ domain, left, top, width: labelBoxWidth }) => (
        <View
          key={domain.key}
          pointerEvents="none"
          style={{
            position: "absolute",
            top,
            left,
            width: labelBoxWidth,
            alignItems: "center",
          }}
        >
          <AppText
            variant="micro"
            color={domain.color}
            style={{ textAlign: "center", fontSize: 9.5, lineHeight: 12 }}
          >
            {domain.shortLabel}
          </AppText>
          <AppText
            variant="micro"
            color={colors.muted}
            style={{ textAlign: "center", fontSize: 8.5, lineHeight: 12 }}
          >
            {scores[domain.key]}%
          </AppText>
        </View>
      ))}
    </View>
  );
}
