import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { arcPath } from '@/lib/chart-math';

const RING_WIDTH = 22;
const GAP_DEGREES = 3;
const AnimatedPath = Animated.createAnimatedComponent(Path);

export type DonutSegment = {
  id: string;
  label: string;
  color: string;
  value: number;
};

type ActivityDonutProps = {
  size: number;
  segments: DonutSegment[];
  centerLabel: string;
  centerValue: string;
};

/** Animated donut built from SVG arcs. */
export function ActivityDonut({ size, segments, centerLabel, centerValue }: ActivityDonutProps) {
  const theme = useTheme();

  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  let cursor = 0;
  const arcs = segments.map((segment) => {
    const sweep = total > 0 ? (segment.value / total) * 360 : 0;
    const start = cursor + GAP_DEGREES / 2;
    const end = cursor + sweep - GAP_DEGREES / 2;
    cursor += sweep;
    return { ...segment, start, end: Math.max(start + 1, end) };
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {total === 0 || arcs.length === 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={(size - RING_WIDTH) / 2}
            stroke={theme.backgroundSelected}
            strokeWidth={RING_WIDTH}
            fill="none"
          />
        ) : (
          arcs.map((arc, index) => (
            <Segment
              key={arc.id}
              size={size}
              start={arc.start}
              end={arc.end}
              color={arc.color}
              index={index}
            />
          ))
        )}
      </Svg>

      <View style={styles.center}>
        <Text style={[styles.centerLabel, { color: theme.textSecondary }]}>{centerLabel}</Text>
        <Text style={[styles.centerValue, { color: theme.text }]} numberOfLines={1}>
          {centerValue}
        </Text>
      </View>
    </View>
  );
}

function Segment({
  size,
  start,
  end,
  color,
  index,
}: {
  size: number;
  start: number;
  end: number;
  color: string;
  index: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      index * 90,
      withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }),
    );
  }, [index, progress]);

  const animatedProps = useAnimatedProps(() => ({
    d: arcPath(
      size / 2,
      size / 2,
      (size - RING_WIDTH) / 2,
      start,
      start + (end - start) * progress.value,
    ),
  }));

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      stroke={color}
      strokeWidth={RING_WIDTH}
      strokeLinecap="round"
      fill="none"
    />
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 28,
  },
  centerLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  centerValue: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
});

export default ActivityDonut;
