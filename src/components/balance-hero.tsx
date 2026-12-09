import { StyleSheet, Text, View } from 'react-native';

import { AnimatedRupiah } from '@/components/animated-rupiah';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatRupiah } from '@/lib/format';

type BalanceHeroProps = {
  balance: number;
  income: number;
  expense: number;
};

/** Flat, quiet balance card. No gradients, glow, or decoration. */
export function BalanceHero({ balance, income, expense }: BalanceHeroProps) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Total saldo</Text>
        <Text style={[styles.caption, { color: theme.textSecondary }]}>Semua waktu</Text>
      </View>

      <AnimatedRupiah
        value={balance}
        style={[styles.balance, { color: theme.text }]}
      />

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Masuk</Text>
          <Text style={[styles.statValue, { color: theme.income }]} numberOfLines={1}>
            {formatRupiah(income)}
          </Text>
        </View>

        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Keluar</Text>
          <Text style={[styles.statValue, { color: theme.expense }]} numberOfLines={1}>
            {formatRupiah(expense)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.four,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: 11,
    fontWeight: '500',
  },
  balance: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.4,
    height: 48,
    padding: 0,
    includeFontPadding: false,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    gap: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 30,
    marginHorizontal: Spacing.three,
  },
});

export default BalanceHero;
