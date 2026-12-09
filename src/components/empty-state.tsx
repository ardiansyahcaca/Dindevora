import LottieView from 'lottie-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type EmptyStateProps = {
  title: string;
  description: string;
  compact?: boolean;
};

export function EmptyState({ title, description, compact = false }: EmptyStateProps) {
  const theme = useTheme();
  const size = compact ? 96 : 132;

  return (
    <View style={styles.wrapper}>
      <LottieView
        source={require('@/assets/lottie/empty.json')}
        autoPlay
        loop
        style={{ width: size, height: size }}
      />
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.description, { color: theme.textSecondary }]}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingVertical: Spacing.five,
    gap: Spacing.two,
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
