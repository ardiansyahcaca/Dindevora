import { router } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDayLabel, formatRupiah } from '@/lib/format';
import type { Transaction } from '@/lib/types';

const SWIPE_LIMIT = 132;
const DELETE_THRESHOLD = 74;

type TransactionRowProps = {
  item: Transaction;
  index?: number;
  onDelete: (id: string) => void;
  showDate?: boolean;
};

/** Transaction card that can be swiped to the left to delete it. */
export function TransactionRow({ item, index = 0, onDelete, showDate = false }: TransactionRowProps) {
  const theme = useTheme();
  const isIncome = item.type === 'income';
  const translateX = useSharedValue(0);

  const openEditor = useCallback(() => {
    router.push({ pathname: '/add', params: { id: item.id } });
  }, [item.id]);

  const swipe = Gesture.Pan()
    .activeOffsetX([-14, 14])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      translateX.value = Math.min(0, Math.max(-SWIPE_LIMIT, event.translationX));
    })
    .onEnd(() => {
      if (translateX.value < -DELETE_THRESHOLD) {
        translateX.value = withTiming(-460, { duration: 200 }, (finished) => {
          if (finished) runOnJS(onDelete)(item.id);
        });
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 220 });
      }
    });

  const tap = Gesture.Tap()
    .maxDistance(10)
    .onEnd((_event, success) => {
      if (success) runOnJS(openEditor)();
    });

  const gesture = Gesture.Exclusive(swipe, tap);

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const activity = item.activity.trim() || 'Tanpa keterangan';

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 10) * 55)
        .springify()
        .damping(18)}
      exiting={FadeOut.duration(180)}
      layout={LinearTransition.springify().damping(18)}>
      <View style={styles.container}>
        <View style={[styles.deleteLayer, { backgroundColor: theme.expense }]}>
          <Text style={styles.deleteIcon}>🗑</Text>
          <Text style={styles.deleteLabel}>Hapus</Text>
        </View>

        <GestureDetector gesture={gesture}>
          <Animated.View
            style={[
              styles.row,
              { backgroundColor: theme.card, borderColor: theme.border },
              rowStyle,
            ]}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: isIncome ? theme.incomeSoft : theme.expenseSoft },
              ]}>
              <Text style={[styles.icon, { color: isIncome ? theme.income : theme.expense }]}>
                {isIncome ? '↑' : '↓'}
              </Text>
            </View>

            <View style={styles.body}>
              <Text numberOfLines={1} style={[styles.title, { color: theme.text }]}>
                {activity}
              </Text>
              <Text numberOfLines={1} style={[styles.subtitle, { color: theme.textSecondary }]}>
                {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                {showDate ? ` · ${formatDayLabel(item.date)}` : ''}
              </Text>
            </View>

            <Text
              style={[
                styles.amount,
                { color: isIncome ? theme.income : theme.expense },
              ]}>
              {isIncome ? '+' : '−'}
              {formatRupiah(item.amount)}
            </Text>
          </Animated.View>
        </GestureDetector>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.two,
  },
  deleteLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: Spacing.four,
    gap: 2,
  },
  deleteIcon: {
    fontSize: 18,
  },
  deleteLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three - 2,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: -1,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  subtitle: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  amount: {
    fontSize: 14.5,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
