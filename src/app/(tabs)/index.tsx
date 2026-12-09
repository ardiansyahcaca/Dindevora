import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BalanceHero } from '@/components/balance-hero';
import { CashflowChart, type CashflowDay } from '@/components/cashflow-chart';
import { EmptyState } from '@/components/empty-state';
import { ProgressBar } from '@/components/progress-bar';
import { TransactionRow } from '@/components/transaction-row';
import { BottomTabInset, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMonthYear, formatRupiah, lastDays } from '@/lib/format';
import { useTransactions } from '@/lib/store';

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions, totals, monthTotals, ready, removeTransaction } = useTransactions();

  const weekData = useMemo<CashflowDay[]>(() => {
    const days = lastDays(7);
    return days.map((date) => {
      let income = 0;
      let expense = 0;
      for (const item of transactions) {
        if (item.date !== date) continue;
        if (item.type === 'income') income += item.amount;
        else expense += item.amount;
      }
      return { date, income, expense };
    });
  }, [transactions]);

  const recent = transactions.slice(0, 4);
  const monthFlow = monthTotals.income + monthTotals.expense;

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
      <Animated.View entering={FadeInDown.duration(420)} style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.brand, { color: theme.text }]}>Dindevora</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Lihat riwayat bulan ini"
            onPress={() => router.push('/history')}
            style={[
              styles.monthChip,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}>
            <Text style={[styles.monthText, { color: theme.text }]}>{formatMonthYear()}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pengaturan"
            onPress={() => router.push('/settings')}
            hitSlop={8}
            style={({ pressed }) => [
              styles.settingsButton,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}>
            <Text style={[styles.settingsIcon, { color: theme.text }]}>{'\u2699\uFE0E'}</Text>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(70).duration(460)}>
        <BalanceHero
          balance={totals.balance}
          income={totals.income}
          expense={totals.expense}
        />
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(130).duration(460)}
        style={styles.statRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pemasukan bulan ini</Text>
          <Text style={[styles.statValue, { color: theme.income }]}>
            {formatRupiah(monthTotals.income)}
          </Text>
          <ProgressBar
            value={monthFlow > 0 ? monthTotals.income / monthFlow : 0}
            color={theme.income}
            trackColor={theme.incomeSoft}
            delay={200}
          />
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pengeluaran bulan ini</Text>
          <Text style={[styles.statValue, { color: theme.expense }]}>
            {formatRupiah(monthTotals.expense)}
          </Text>
          <ProgressBar
            value={monthFlow > 0 ? monthTotals.expense / monthFlow : 0}
            color={theme.expense}
            trackColor={theme.expenseSoft}
            delay={280}
          />
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(190).duration(460)}
        style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Arus kas 7 hari</Text>
          <Text style={[styles.cardHint, { color: theme.textSecondary }]}>masuk vs keluar</Text>
        </View>
        <CashflowChart data={weekData} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(250).duration(460)} style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Transaksi terbaru</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/history')}
          hitSlop={8}>
          <Text style={[styles.link, { color: theme.accent }]}>Lihat semua</Text>
        </Pressable>
      </Animated.View>

      <View>
        {!ready ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Memuat transaksi…
            </Text>
          </View>
        ) : recent.length === 0 ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <EmptyState
              compact
              title="Belum ada transaksi"
              description="Tekan tombol + untuk mencatat pemasukan atau pengeluaran pertamamu."
            />
          </View>
        ) : (
          recent.map((item, index) => (
            <TransactionRow
              key={item.id}
              item={item}
              index={index}
              onDelete={removeTransaction}
              showDate
            />
          ))
        )}
      </View>

      {recent.length > 0 ? (
        <View style={styles.footerNotes}>
          <Text style={[styles.hint, { color: theme.textSecondary }]}>
            Geser kartu ke kiri untuk menghapus transaksi.
          </Text>
          <Text style={[styles.storageNote, { color: theme.textSecondary }]}>
            Riwayat tersimpan otomatis di perangkat ini.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    gap: 2,
  },
  brand: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.9,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  monthChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  monthText: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  settingsButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  settingsIcon: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 18,
  },
  statRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  statCard: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 15,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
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
    fontSize: 11,
    fontWeight: '600',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  link: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  footerNotes: {
    gap: 4,
    marginTop: -6,
  },
  hint: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 12.5,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: Spacing.two,
  },
  storageNote: {
    fontSize: 10.5,
    fontWeight: '500',
    textAlign: 'center',
  },
});
