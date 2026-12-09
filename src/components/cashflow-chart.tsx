import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Rect } from 'react-native-svg';

import { Spacing } from '@/constants/theme';
import { formatWeekday } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';

const CHART_HEIGHT = 118;
const AnimatedRect = Animated.createAnimatedComponent(Rect);

export type CashflowDay = {
  date: string;
  income: number;
  expense: number;
};

type CashflowChartProps = {
  data: CashflowDay[];
};

/** Animated bar chart comparing income and expense per day. */
export function CashflowChart({ data }: CashflowChartProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  const max = Math.max(1, ...data.flatMap((day) => [day.income, day.expense]));
  const groupWidth = data.length > 0 ? width / data.length : 0;
  const barWidth = Math.min(10, Math.max(5, groupWidth / 4.4));

  return (
    <View style={styles.wrapper}>
      <View style={styles.legend}>
        <Legend color={theme.income} label="Masuk" />
        <Legend color={theme.expense} label="Keluar" />
      </View>

      <View
        style={styles.chartArea}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={CHART_HEIGHT}>
            <Line
              x1={0}
              y1={CHART_HEIGHT - 1}
              x2={width}
              y2={CHART_HEIGHT - 1}
              stroke={theme.border}
              strokeWidth={1}
            />
            {data.map((day, index) => {
              const groupCenter = groupWidth * index + groupWidth / 2;
              return (
                <Bar
                  key={`${day.date}-income`}
                  x={groupCenter - barWidth - 2}
                  width={barWidth}
                  value={day.income}
                  max={max}
                  color={theme.income}
                  index={index}
                />
              );
            })}
            {data.map((day, index) => {
              const groupCenter = groupWidth * index + groupWidth / 2;
              return (
                <Bar
                  key={`${day.date}-expense`}
                  x={groupCenter + 2}
                  width={barWidth}
                  value={day.expense}
                  max={max}
                  color={theme.expense}
                  index={index}
                />
              );
            })}
          </Svg>
        ) : null}
      </View>

      <View style={styles.labels}>
        {data.map((day) => (
          <Text key={day.date} style={[styles.label, { color: theme.textSecondary }]}>
            {formatWeekday(day.date)}
          </Text>
        ))}
      </View>
    </View>
  );
}

function Bar({
  x,
  width,
  value,
  max,
  color,
  index,
}: {
  x: number;
  width: number;
  value: number;
  max: number;
  color: string;
  index: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      index * 60,
      withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }),
    );
  }, [index, progress]);

  const animatedProps = useAnimatedProps(() => {
    const ratio = max > 0 ? value / max : 0;
    const height = Math.max(4, ratio * (CHART_HEIGHT - 8) * progress.value);
    return {
      y: CHART_HEIGHT - height,
      height,
    };
  });

  return (
    <AnimatedRect
      x={x}
      width={width}
      rx={width / 2}
      fill={color}
      animatedProps={animatedProps}
    />
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendText, { color: theme.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
  legend: {
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'flex-end',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  chartArea: {
    height: CHART_HEIGHT,
  },
  labels: {
    flexDirection: 'row',
  },
  label: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});

export default CashflowChart;
