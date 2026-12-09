import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type EmptyStateProps = {
  title: string;
  description: string;
  compact?: boolean;
};

/**
 * Web fallback for the Lottie empty state: Lottie needs an extra web runtime,
 * so the same three-bar motif is rebuilt with Reanimated.
 */
export function EmptyState({ title, description, compact = false }: EmptyStateProps) {
  const theme = useTheme();
  const scale = compact ? 0.72 : 1;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.bars, { transform: [{ scale }] }]}>
        <PulsingBar delay={0} height={58} color="#6C4CF1" />
        <PulsingBar delay={140} height={80} color="#3AD3A0" />
        <PulsingBar delay={280} height={44} color="#F98C40" />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.description, { color: theme.textSecondary }]}>{description}</Text>
    </View>
  );
}

function PulsingBar({ delay, height, color }: { delay: number; height: number; color: string }) {
  const progress = useSharedValue(0.35);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
  }, [delay, progress]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scaleY: progress.value }],
  }));

  return (
    <Animated.View
      style={[{ width: 20, height, borderRadius: 10, backgroundColor: color }, style]}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingVertical: Spacing.five,
    gap: Spacing.two,
  },
  bars: {
    height: 84,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 12.5,
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: 240,
    lineHeight: 18,
  },
});
