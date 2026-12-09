import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityDonut, type DonutSegment } from '@/components/activity-donut';
import { EmptyState } from '@/components/empty-state';
import { ProgressBar } from '@/components/progress-bar';
import { BottomTabInset, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { activityKey, colorForActivity } from '@/lib/activity';
import { formatCompact, formatMonthYear, formatRupiah, isSameMonth } from '@/lib/format';
import { useTransactions } from '@/lib/store';

const DONUT_SIZE = 196;

export default function StatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions } = useTransactions();

  const monthItems = useMemo(
    () => transactions.filter((item) => isSameMonth(item.date)),
    [transactions],
  );

  const income = monthItems
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = monthItems
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);

  const segments = useMemo<DonutSegment[]>(() => {
    const totals = new Map<string, { label: string; value: number }>();
    for (const item of monthItems) {
      if (item.type !== 'expense') continue;
      const key = activityKey(item.activity) || 'tanpa-keterangan';
      const label = item.activity.trim() || 'Tanpa keterangan';
      const existing = totals.get(key);
      if (existing) existing.value += item.amount;
      else totals.set(key, { label, value: item.amount });
    }

    const sorted = Array.from(totals.entries()).sort((a, b) => b[1].value - a[1].value);
    const top = sorted.slice(0, 5);
    const rest = sorted.slice(5);

    const result: DonutSegment[] = top.map(([id, entry]) => ({
      id,
      label: entry.label,
      color: colorForActivity(id),
      value: entry.value,
    }));

    if (rest.length > 0) {
      result.push({
        id: 'lainnya',
        label: 'Lainnya',
        color: '#7D879E',
        value: rest.reduce((sum, [, entry]) => sum + entry.value, 0),
      });
    }

    return result;
  }, [monthItems]);

  const dayOfMonth = new Date().getDate();
  const dailyAverage = Math.round(expense / Math.max(1, dayOfMonth));
  const flow = income + expense;
  const savingsRate = income > 0 ? Math.max(0, (income - expense) / income) : 0;
  const topActivity = segments[0];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 10,
        paddingHorizontal: Spacing.three,
        paddingBottom: BottomTabInset + insets.bottom + Spacing.four,
        gap: Spacing.four,
      }}
      showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInDown.duration(400)} style={styles.titleRow}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Statistik</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {formatMonthYear()}
          </Text>
        </View>
        <View
          style={[
            styles.chip,
            { backgroundColor: theme.accentSoft, borderColor: theme.accent },
          ]}>
          <Text style={[styles.chipText, { color: theme.accent }]}>
            {monthItems.length} transaksi
          </Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(70).duration(460)}
        style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Pengeluaran per aktivitas</Text>
          <Text style={[styles.cardHint, { color: theme.textSecondary }]}>
            {formatCompact(expense)}
          </Text>
        </View>

        {segments.length === 0 ? (
          <EmptyState
            compact
            title="Belum ada pengeluaran"
            description="Catat pengeluaran bulan ini untuk melihat pembagian aktivitasnya."
          />
        ) : (
          <View style={styles.donutWrap}>
            <ActivityDonut
              size={DONUT_SIZE}
              segments={segments}
              centerLabel="Total"
              centerValue={formatRupiah(expense)}
            />
            <View style={styles.legendList}>
              {segments.map((segment, index) => {
                const share = expense > 0 ? segment.value / expense : 0;
                return (
                  <View key={segment.id} style={styles.legendRow}>
                    <View style={styles.legendTop}>
                      <View style={[styles.legendDot, { backgroundColor: segment.color }]} />
                      <Text
                        numberOfLines={1}
                        style={[styles.legendLabel, { color: theme.text }]}>
                        {segment.label}
                      </Text>
                      <Text style={[styles.legendShare, { color: theme.textSecondary }]}>
                        {Math.round(share * 100)}%
                      </Text>
                    </View>
                    <ProgressBar
                      value={share}
                      color={segment.color}
                      trackColor={theme.backgroundSelected}
                      height={5}
                      delay={index * 60}
                    />
                    <Text style={[styles.legendValue, { color: theme.textSecondary }]}>
                      {formatRupiah(segment.value)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(140).duration(460)}
        style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Pemasukan vs pengeluaran</Text>

        <View style={styles.compareRow}>
          <View style={styles.compareItem}>
            <Text style={[styles.compareLabel, { color: theme.textSecondary }]}>Masuk</Text>
            <Text style={[styles.compareValue, { color: theme.income }]}>
              {formatRupiah(income)}
            </Text>
          </View>
          <View style={[styles.compareDivider, { backgroundColor: theme.border }]} />
          <View style={styles.compareItem}>
            <Text style={[styles.compareLabel, { color: theme.textSecondary }]}>Keluar</Text>
            <Text style={[styles.compareValue, { color: theme.expense }]}>
              {formatRupiah(expense)}
            </Text>
          </View>
        </View>

        <View style={styles.splitBar}>
          <View
            style={{
              flex: flow > 0 ? Math.max(income, 1) : 1,
              height: 10,
              borderTopLeftRadius: 5,
              borderBottomLeftRadius: 5,
              backgroundColor: theme.income,
            }}
          />
          <View
            style={{
              flex: flow > 0 ? Math.max(expense, 1) : 1,
              height: 10,
              borderTopRightRadius: 5,
              borderBottomRightRadius: 5,
              backgroundColor: theme.expense,
            }}
          />
        </View>

        <Text style={[styles.note, { color: theme.textSecondary }]}>
          {income === 0
            ? 'Belum ada pemasukan tercatat bulan ini.'
            : `Kamu menyisihkan sekitar ${Math.round(savingsRate * 100)}% dari pemasukan bulan ini.`}
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(210).duration(460)}
        style={styles.insightRow}>
        <InsightCard
          label="Rata-rata / hari"
          value={formatRupiah(dailyAverage)}
          hint="pengeluaran"
        />
        <InsightCard
          label="Aktivitas terbesar"
          value={topActivity ? topActivity.label : '—'}
          hint={topActivity ? formatRupiah(topActivity.value) : 'belum ada data'}
        />
      </Animated.View>
    </ScrollView>
  );
}

function InsightCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  const theme = useTheme();
  return (
    <View
      style={[styles.insightCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Text style={[styles.insightLabel, { color: theme.textSecondary }]}>{label}</Text>
      <Text numberOfLines={1} style={[styles.insightValue, { color: theme.text }]}>
        {value}
      </Text>
      <Text numberOfLines={1} style={[styles.insightHint, { color: theme.textSecondary }]}>
        {hint}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  card: {
    padding: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.three,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  cardHint: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  donutWrap: {
    alignItems: 'center',
    gap: Spacing.four,
    paddingBottom: Spacing.two,
  },
  legendList: {
    alignSelf: 'stretch',
    gap: Spacing.three - 4,
  },
  legendRow: {
    gap: 5,
  },
  legendTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
  },
  legendShare: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  legendValue: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 1,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compareItem: {
    flex: 1,
    gap: 3,
  },
  compareLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  compareValue: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  compareDivider: {
    width: StyleSheet.hairlineWidth,
    height: 30,
    marginHorizontal: Spacing.three,
  },
  splitBar: {
    flexDirection: 'row',
    gap: 3,
  },
  note: {
    fontSize: 11.5,
    fontWeight: '500',
    lineHeight: 17,
  },
  insightRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  insightCard: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 3,
  },
  insightLabel: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  insightValue: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  insightHint: {
    fontSize: 10.5,
    fontWeight: '500',
  },
});
