import { useMemo, useState } from 'react';
import {
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { TransactionRow } from '@/components/transaction-row';
import { BottomTabInset, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  formatDayLabel,
  formatMonthKey,
  formatRupiah,
  monthKey,
  shiftMonthKey,
} from '@/lib/format';
import { useTransactions } from '@/lib/store';
import type { Transaction, TransactionType } from '@/lib/types';

type Filter = 'all' | TransactionType;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'income', label: 'Masuk' },
  { key: 'expense', label: 'Keluar' },
];

export default function HistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions, removeTransaction } = useTransactions();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [month, setMonth] = useState(() => monthKey());

  const isCurrentMonth = month === monthKey();
  const monthLabel = formatMonthKey(month);

  const monthItems = useMemo(
    () => transactions.filter((item) => item.date.startsWith(`${month}-`)),
    [transactions, month],
  );

  const monthIncome = monthItems
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  const monthExpense = monthItems
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);

  const sections = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const filtered = monthItems.filter((item) => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (!normalized) return true;
      return item.activity.toLowerCase().includes(normalized);
    });

    const grouped = new Map<string, Transaction[]>();
    for (const item of filtered) {
      const list = grouped.get(item.date);
      if (list) list.push(item);
      else grouped.set(item.date, [item]);
    }

    return Array.from(grouped.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, data]) => ({
        title: date,
        data,
        total: data.reduce(
          (sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount),
          0,
        ),
      }));
  }, [monthItems, filter, query]);

  const narrowsResults = query.trim().length > 0 || filter !== 'all';

  return (
    <SectionList
      style={{ flex: 1, backgroundColor: theme.background }}
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingTop: insets.top + 10,
        paddingHorizontal: Spacing.three,
        paddingBottom: BottomTabInset + insets.bottom + Spacing.four,
      }}
      ListHeaderComponent={
        <View style={styles.header}>
          <Animated.View entering={FadeInDown.duration(400)} style={styles.titleRow}>
            <View>
              <Text style={[styles.title, { color: theme.text }]}>Riwayat</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Pengeluaran per bulan
              </Text>
            </View>
            {!isCurrentMonth ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setMonth(monthKey())}
                hitSlop={8}>
                <Text style={[styles.currentLink, { color: theme.accent }]}>Bulan ini</Text>
              </Pressable>
            ) : null}
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(50).duration(400)}
            style={[
              styles.monthCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}>
            <View style={styles.monthNav}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bulan sebelumnya"
                hitSlop={8}
                onPress={() => setMonth(shiftMonthKey(month, -1))}
                style={({ pressed }) => [
                  styles.monthNavButton,
                  {
                    backgroundColor: theme.backgroundSelected,
                    transform: [{ scale: pressed ? 0.92 : 1 }],
                  },
                ]}>
                <Text style={[styles.monthArrow, { color: theme.text }]}>‹</Text>
              </Pressable>

              <View style={styles.monthCenter}>
                <Text style={[styles.monthLabel, { color: theme.text }]}>{monthLabel}</Text>
                <Text style={[styles.monthHint, { color: theme.textSecondary }]}>
                  {isCurrentMonth ? 'Bulan berjalan' : 'Arsip transaksi'}
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bulan berikutnya"
                accessibilityState={{ disabled: isCurrentMonth }}
                disabled={isCurrentMonth}
                hitSlop={8}
                onPress={() => setMonth(shiftMonthKey(month, 1))}
                style={({ pressed }) => [
                  styles.monthNavButton,
                  {
                    backgroundColor: theme.backgroundSelected,
                    opacity: isCurrentMonth ? 0.35 : 1,
                    transform: [{ scale: pressed ? 0.92 : 1 }],
                  },
                ]}>
                <Text style={[styles.monthArrow, { color: theme.text }]}>›</Text>
              </Pressable>
            </View>

            <View style={[styles.monthStats, { borderTopColor: theme.border }]}>
              <MonthStat label="Masuk" value={monthIncome} color={theme.income} />
              <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
              <MonthStat label="Keluar" value={monthExpense} color={theme.expense} />
              <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
              <MonthStat
                label="Selisih"
                value={monthIncome - monthExpense}
                color={monthIncome - monthExpense < 0 ? theme.expense : theme.text}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View
              style={[
                styles.searchBox,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}>
              <Text style={[styles.searchIcon, { color: theme.textSecondary }]}>⌕</Text>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Cari aktivitas di bulan ini"
                placeholderTextColor={theme.textSecondary}
                selectionColor={theme.accent}
                style={[styles.searchInput, { color: theme.text }]}
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={10}>
                  <Text style={[styles.clear, { color: theme.textSecondary }]}>✕</Text>
                </Pressable>
              ) : null}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(140).duration(400)} style={styles.filterRow}>
            {FILTERS.map((item) => (
              <FilterChip
                key={item.key}
                label={item.label}
                active={filter === item.key}
                onPress={() => setFilter(item.key)}
              />
            ))}
          </Animated.View>
        </View>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionDate, { color: theme.text }]}>
            {formatDayLabel(section.title)}
          </Text>
          <Text
            style={[
              styles.sectionTotal,
              { color: section.total >= 0 ? theme.income : theme.expense },
            ]}>
            {section.total >= 0 ? '+' : '−'}
            {formatRupiah(Math.abs(section.total))}
          </Text>
        </View>
      )}
      renderItem={({ item, index }) => (
        <TransactionRow item={item} index={index} onDelete={removeTransaction} />
      )}
      ListEmptyComponent={
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <EmptyState
            compact
            title={narrowsResults ? 'Tidak ditemukan' : 'Belum ada transaksi'}
            description={
              narrowsResults
                ? `Tidak ada transaksi yang cocok di ${monthLabel}. Coba kata kunci atau filter lain.`
                : `Belum ada transaksi tercatat di ${monthLabel}.`
            }
          />
        </View>
      }
      ListFooterComponent={
        sections.length > 0 ? (
          <Text style={[styles.footerHint, { color: theme.textSecondary }]}>
            Geser kartu ke kiri untuk menghapus transaksi.
          </Text>
        ) : undefined
      }
    />
  );
}

function MonthStat({ label, value, color }: { label: string; value: number; color: string }) {
  const theme = useTheme();

  return (
    <View style={styles.monthStat}>
      <Text style={[styles.monthStatLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={[styles.monthStatValue, { color }]}>
        {formatRupiah(value)}
      </Text>
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={active ? { selected: true } : {}}
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        {
          backgroundColor: active ? theme.accent : theme.card,
          borderColor: active ? theme.accent : theme.border,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}>
      <Text
        style={[styles.filterLabel, { color: active ? theme.onAccent : theme.textSecondary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.9,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
  },
  currentLink: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  monthCard: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  monthNavButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthArrow: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
    marginTop: -2,
  },
  monthCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  monthLabel: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  monthHint: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  monthStats: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.three,
    paddingVertical: Spacing.three,
  },
  monthStat: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  monthStatLabel: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  monthStatValue: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    marginVertical: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    height: 46,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchIcon: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: -2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    padding: 0,
  },
  clear: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  filterLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  sectionDate: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionTotal: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.two,
  },
  footerHint: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: Spacing.three,
  },
});
