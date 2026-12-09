import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

type ProgressBarProps = {
  /** 0 – 1 */
  value: number;
  color: string;
  trackColor: string;
  height?: number;
  delay?: number;
  style?: ViewStyle;
};

export function ProgressBar({
  value,
  color,
  trackColor,
  height = 6,
  delay = 0,
  style,
}: ProgressBarProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(Math.max(0.02, Math.min(1, value)), {
        duration: 780,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [value, delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={[styles.track, { height, borderRadius: height / 2, backgroundColor: trackColor }, style]}>
      <Animated.View
        style={[styles.fill, { borderRadius: height / 2, backgroundColor: color }, animatedStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
