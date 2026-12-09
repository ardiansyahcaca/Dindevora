import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMonthYear, isoDate, parseISO } from '@/lib/format';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

type CalendarProps = {
  /** Selected day as `YYYY-MM-DD`. */
  value: string;
  onChange: (iso: string) => void;
};

type MonthView = {
  year: number;
  month: number;
};

/** Full month calendar with navigation. Future days cannot be picked. */
export function Calendar({ value, onChange }: CalendarProps) {
  const theme = useTheme();
  const today = isoDate();

  const [view, setView] = useState<MonthView>(() => {
    const selected = parseISO(value);
    return { year: selected.getFullYear(), month: selected.getMonth() };
  });

  const monthStart = new Date(view.year, view.month, 1);
  const leadingBlanks = (monthStart.getDay() + 6) % 7;
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let index = 0; index < leadingBlanks; index += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (number | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    rows.push(cells.slice(index, index + 7));
  }

  const todayMonth = { year: parseISO(today).getFullYear(), month: parseISO(today).getMonth() };
  const isCurrentMonth = view.year === todayMonth.year && view.month === todayMonth.month;
  const canGoNext = !isCurrentMonth && (view.year < todayMonth.year || (view.year === todayMonth.year && view.month < todayMonth.month));

  function shiftMonth(direction: number) {
    setView((current) => {
      const next = new Date(current.year, current.month + direction, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bulan sebelumnya"
          onPress={() => shiftMonth(-1)}
          hitSlop={6}
          style={({ pressed }) => [
            styles.navButton,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.6 : 1 },
          ]}>
          <Text style={[styles.navGlyph, { color: theme.text }]}>‹</Text>
        </Pressable>

        <Text style={[styles.monthLabel, { color: theme.text }]}>
          {formatMonthYear(monthStart)}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bulan berikutnya"
          disabled={!canGoNext}
          onPress={() => shiftMonth(1)}
          hitSlop={6}
          style={({ pressed }) => [
            styles.navButton,
            {
              backgroundColor: theme.backgroundElement,
              opacity: !canGoNext ? 0.3 : pressed ? 0.6 : 1,
            },
          ]}>
          <Text style={[styles.navGlyph, { color: theme.text }]}>›</Text>
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map((label) => (
          <View key={label} style={styles.cell}>
            <Text style={[styles.weekday, { color: theme.textSecondary }]}>{label}</Text>
          </View>
        ))}
      </View>

      <Animated.View key={`${view.year}-${view.month}`} entering={FadeIn.duration(180)}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.weekRow}>
            {row.map((day, cellIndex) => {
              if (day === null) return <View key={cellIndex} style={styles.cell} />;

              const iso = isoDate(new Date(view.year, view.month, day));
              return (
                <View key={cellIndex} style={styles.cell}>
                  <DayCell
                    day={day}
                    selected={iso === value}
                    today={iso === today}
                    disabled={iso > today}
                    onPress={() => onChange(iso)}
                  />
                </View>
              );
            })}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

function DayCell({
  day,
  selected,
  today,
  disabled,
  onPress,
}: {
  day: number;
  selected: boolean;
  today: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const scale = useSharedValue(selected ? 1.05 : 1);

  useEffect(() => {
    scale.value = withSpring(selected ? 1.05 : 1, { damping: 14, stiffness: 220 });
  }, [selected, scale]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        disabled={disabled}
        onPress={onPress}
        style={[
          styles.day,
          {
            backgroundColor: selected ? theme.accent : 'transparent',
            borderColor: today && !selected ? theme.accent : 'transparent',
            opacity: disabled ? 0.28 : 1,
          },
        ]}>
        <Text
          style={[
            styles.dayText,
            { color: selected ? theme.onAccent : today ? theme.accent : theme.text },
          ]}>
          {day}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three - 4,
    gap: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  navButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navGlyph: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: -3,
  },
  monthLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  weekRow: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    padding: 2,
  },
  weekday: {
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.2,
    paddingVertical: 2,
  },
  day: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  dayText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
