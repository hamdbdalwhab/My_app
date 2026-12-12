import { useEffect, useId, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";

import { colors } from "@/constants/theme";
import { formatArabicShortDate, fromDateKey } from "@/lib/date";
import { formatPercent } from "@/lib/format";
import type { ReportDay } from "@/lib/reports";
import { AppText } from "@/components/ui/app-text";

type TrendChartProps = {
  days: ReportDay[];
  accentColor?: string;
  height?: number;
};

const TOP = 10;
const BOTTOM = 18;
const SIDE = 7;

export function TrendChart({
  days,
  accentColor = colors.emerald,
  height = 148,
}: TrendChartProps) {
  const [width, setWidth] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(
    Math.max(0, days.length - 1),
  );
  const gradientId = `trend-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    setSelectedIndex(Math.max(0, days.length - 1));
  }, [days.length]);

  const selected = days[selectedIndex];
  const average = useMemo(
    () =>
      Math.round(
        days.reduce((sum, day) => sum + day.score, 0) /
          Math.max(1, days.length),
      ),
    [days],
  );

  const chartWidth = Math.max(width - SIDE * 2, 1);
  const chartHeight = height - TOP - BOTTOM;

  const points = useMemo(() => {
    return days.map((day, index) => {
      const x =
        SIDE +
        chartWidth -
        (days.length <= 1 ? chartWidth / 2 : (index / (days.length - 1)) * chartWidth);
      const y = TOP + (1 - Math.min(100, Math.max(0, day.score)) / 100) * chartHeight;
      return { x, y, day };
    });
  }, [chartHeight, chartWidth, days]);

  const linePath = useMemo(
    () =>
      points
        .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
        .join(" "),
    [points],
  );

  const areaPath = useMemo(() => {
    if (points.length === 0) {
      return "";
    }
    const bottom = TOP + chartHeight;
    return `${linePath} L ${points[points.length - 1]?.x ?? SIDE} ${bottom} L ${
      points[0]?.x ?? SIDE
    } ${bottom} Z`;
  }, [chartHeight, linePath, points]);

  const selectedPoint = points[selectedIndex];

  return (
    <View>
      <View
        style={{ height }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <>
            <View style={StyleSheet.absoluteFill}>
              <Svg width={width} height={height}>
                <Defs>
                  <SvgLinearGradient
                    id={gradientId}
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <Stop offset="0%" stopColor={accentColor} stopOpacity="0.34" />
                    <Stop offset="72%" stopColor={accentColor} stopOpacity="0.08" />
                    <Stop offset="100%" stopColor={accentColor} stopOpacity="0" />
                  </SvgLinearGradient>
                </Defs>

                {[0, 25, 50, 75, 100].map((level) => {
                  const y = TOP + (1 - level / 100) * chartHeight;
                  return (
                    <Line
                      key={level}
                      x1={SIDE}
                      x2={width - SIDE}
                      y1={y}
                      y2={y}
                      stroke="rgba(255,255,255,0.055)"
                      strokeWidth={level === 0 ? 1 : 0.7}
                      strokeDasharray={level === 0 ? undefined : "3 6"}
                    />
                  );
                })}

                {average > 0 ? (
                  <Line
                    x1={SIDE}
                    x2={width - SIDE}
                    y1={TOP + (1 - average / 100) * chartHeight}
                    y2={TOP + (1 - average / 100) * chartHeight}
                    stroke={accentColor}
                    strokeOpacity={0.28}
                    strokeWidth={1}
                    strokeDasharray="4 5"
                  />
                ) : null}

                {points.length > 0 ? (
                  <>
                    <Path d={areaPath} fill={`url(#${gradientId})`} />
                    <Path
                      d={linePath}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                ) : null}

                {selectedPoint ? (
                  <>
                    <Line
                      x1={selectedPoint.x}
                      x2={selectedPoint.x}
                      y1={TOP}
                      y2={TOP + chartHeight}
                      stroke={accentColor}
                      strokeOpacity={0.22}
                      strokeWidth={1}
                    />
                    <Circle
                      cx={selectedPoint.x}
                      cy={selectedPoint.y}
                      r={6}
                      fill={accentColor}
                      fillOpacity={0.16}
                    />
                    <Circle
                      cx={selectedPoint.x}
                      cy={selectedPoint.y}
                      r={3.1}
                      fill={accentColor}
                      stroke="rgba(7,11,20,0.95)"
                      strokeWidth={1.2}
                    />
                  </>
                ) : null}
              </Svg>
            </View>

            <View
              className="absolute inset-0 flex-row"
              style={{ height }}
              pointerEvents="box-none"
            >
              {days.map((day, index) => (
                <Pressable
                  key={day.date}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatArabicShortDate(
                    fromDateKey(day.date),
                  )}: ${day.score} بالمئة`}
                  onPress={() => setSelectedIndex(index)}
                  style={{ flex: 1, height }}
                />
              ))}
            </View>
          </>
        ) : null}
      </View>

      {days.length > 1 ? (
        <View className="mt-1 flex-row items-center justify-between">
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
            {formatArabicShortDate(fromDateKey(days[0]?.date ?? ""))}
          </AppText>
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
            {formatArabicShortDate(
              fromDateKey(days[Math.floor(days.length / 2)]?.date ?? ""),
            )}
          </AppText>
          <AppText variant="micro" color={colors.faint} style={{ fontSize: 8 }}>
            {formatArabicShortDate(
              fromDateKey(days[days.length - 1]?.date ?? ""),
            )}
          </AppText>
        </View>
      ) : null}

      {selected ? (
        <View className="mt-2 flex-row items-center justify-between rounded-xl border border-white/[0.055] bg-white/[0.03] px-3 py-2">
          <View className="items-start">
            <AppText variant="micro" color={colors.faint} style={{ fontSize: 8.5 }}>
              {formatArabicShortDate(fromDateKey(selected.date))}
            </AppText>
            <AppText variant="micro" color={colors.muted} style={{ fontSize: 9 }}>
              {selected.completed}/{selected.total} عناصر · المتوسط{" "}
              {formatPercent(average)}
            </AppText>
          </View>
          <AppText
            variant="bodySemiBold"
            color={selected.score > 0 ? accentColor : colors.faint}
            style={{ fontSize: 15 }}
          >
            {selected.score}%
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
