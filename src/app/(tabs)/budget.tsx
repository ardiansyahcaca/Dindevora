import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgressBar } from '@/components/progress-bar';
import { BottomTabInset, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatCompact, formatMonthYear, formatRupiah, isSameMonth } from '@/lib/format';
import { useTransactions } from '@/lib/store';

const PRESETS = [500000, 1000000, 2000000, 5000000];

export default function BudgetScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions, budget, setBudget } = useTransactions();

  const spent = useMemo(
    () =>
      transactions
        .filter((item) => item.type === 'expense' && isSameMonth(item.date))
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions],
  );

  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // `null` means "show the saved budget"; typing stores a local draft.
  const shownDraft = draft ?? (budget > 0 ? String(budget) : '');

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2200);
    return () => clearTimeout(timer);
  }, [saved]);

  const ratio = budget > 0 ? spent / budget : 0;
  const remaining = Math.max(budget - spent, 0);
  const overspent = Math.max(spent - budget, 0);
  const statusColor =
    budget === 0
      ? theme.accent
      : ratio >= 1
        ? theme.expense
        : ratio >= 0.8
          ? '#F59E0B'
          : theme.income;
  const statusLabel =
    budget === 0
      ? 'Belum diatur'
      : ratio >= 1
        ? 'Lewat budget'
        : ratio >= 0.8
          ? 'Hampir habis'
          : 'Aman';

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - today.getDate() + 1);
  const dailyLeft = budget > 0 ? remaining / daysLeft : 0;

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    setError(null);

    const result = await setBudget(Number(shownDraft) || 0);

    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDraft(null);
    setSaved(true);
  }

  function addPreset(amount: number) {
    setDraft(String((Number(shownDraft) || 0) + amount));
    setError(null);
    setSaved(false);
  }

  async function handleClear() {
    if (saving) return;
    setSaving(true);
    setError(null);

    const result = await setBudget(0);

    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDraft(null);
    setSaved(true);
  }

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
          <Text style={[styles.title, { color: theme.text }]}>Budget</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{formatMonthYear()}</Text>
        </View>
        <View
          style={[
            styles.statusChip,
            { backgroundColor: `${statusColor}1F`, borderColor: statusColor },
          ]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(70).duration(460)}
        style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
          {budget > 0 ? 'Sisa budget bulan ini' : 'Pengeluaran bulan ini'}
        </Text>
        <Text style={[styles.summaryValue, { color: theme.text }]}>
          {formatRupiah(budget > 0 ? remaining : spent)}
        </Text>

        {budget > 0 ? (
          <ProgressBar
            value={Math.min(1, ratio)}
            color={statusColor}
            trackColor={theme.backgroundSelected}
            height={10}
            delay={150}
          />
        ) : null}

        <View style={styles.summaryFooter}>
          <Text style={[styles.summaryHint, { color: theme.textSecondary }]}>
            {budget > 0 ? `Terpakai ${formatRupiah(spent)}` : 'Belum ada batas bulanan'}
          </Text>
          <Text style={[styles.summaryHint, { color: theme.textSecondary }]}>
            {budget === 0
              ? 'atur di bawah'
              : overspent > 0
                ? `Lewat ${formatRupiah(overspent)}`
                : `dari ${formatRupiah(budget)}`}
          </Text>
        </View>

        {budget > 0 ? (
          <Text style={[styles.dailyHint, { color: theme.textSecondary }]}>
            Sisa {formatRupiah(dailyLeft)}/hari untuk {daysLeft} hari ke depan.
          </Text>
        ) : null}
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(130).duration(460)}
        style={[styles.editorCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.editorHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Atur batas bulanan</Text>
          {saved ? (
            <Text style={[styles.savedText, { color: theme.income }]}>Tersimpan</Text>
          ) : null}
        </View>
        <Text style={[styles.editorHint, { color: theme.textSecondary }]}>
          Satu batas untuk semua pengeluaran. Berlaku di setiap bulan.
        </Text>

        <View style={styles.editorInputRow}>
          <Text style={[styles.editorPrefix, { color: theme.textSecondary }]}>Rp</Text>
          <TextInput
            value={shownDraft ? formatRupiah(Number(shownDraft) || 0, { symbol: false }) : ''}
            onChangeText={(text) => {
              setDraft(text.replace(/\D/g, '').slice(0, 12));
              setError(null);
              setSaved(false);
            }}
            keyboardType="number-pad"
            inputMode="numeric"
            placeholder="0"
            placeholderTextColor={theme.textSecondary}
            selectionColor={theme.accent}
            style={[
              styles.editorInput,
              {
                color: theme.text,
                borderColor: theme.border,
                backgroundColor: theme.backgroundElement,
              },
            ]}
          />
        </View>

        <View style={styles.presetRow}>
          {PRESETS.map((amount) => (
            <Pressable
              key={amount}
              accessibilityRole="button"
              accessibilityLabel={`Tambah ${formatRupiah(amount)}`}
              onPress={() => addPreset(amount)}
              style={({ pressed }) => [
                styles.preset,
                { backgroundColor: theme.backgroundSelected, opacity: pressed ? 0.6 : 1 },
              ]}>
              <Text style={[styles.presetText, { color: theme.textSecondary }]}>
                +{formatCompact(amount)}
              </Text>
            </Pressable>
          ))}
        </View>

        {error ? (
          <Text style={[styles.errorText, { color: theme.expense }]}>{error}</Text>
        ) : null}

        <View style={styles.actionRow}>
          <Pressable
            accessibilityRole="button"
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: theme.accent, opacity: saving ? 0.55 : pressed ? 0.85 : 1 },
            ]}>
            <Text style={[styles.actionText, { color: theme.onAccent }]}>
              {saving ? 'Menyimpan…' : 'Simpan budget'}
            </Text>
          </Pressable>

          {budget > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={handleClear}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: theme.expenseSoft, opacity: pressed ? 0.85 : 1 },
              ]}>
              <Text style={[styles.actionText, { color: theme.expense }]}>Kosongkan</Text>
            </Pressable>
          ) : null}
        </View>
      </Animated.View>

      <Text style={[styles.footerHint, { color: theme.textSecondary }]}>
        Budget adalah pengingat, bukan pemotong otomatis. Kamu tetap bisa mencatat pengeluaran
        melewati batas.
      </Text>
    </ScrollView>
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
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  summaryCard: {
    padding: Spacing.four - 4,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
  },
  summaryLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  summaryValue: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 2,
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryHint: {
    fontSize: 11,
    fontWeight: '600',
  },
  dailyHint: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  editorCard: {
    padding: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two + 2,
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  savedText: {
    fontSize: 11,
    fontWeight: '700',
  },
  editorHint: {
    fontSize: 11.5,
    fontWeight: '500',
    lineHeight: 17,
    marginTop: -2,
  },
  editorInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editorPrefix: {
    fontSize: 13,
    fontWeight: '700',
  },
  editorInput: {
    flex: 1,
    height: 46,
    borderRadius: Radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.two + 2,
    fontSize: 16,
    fontWeight: '700',
  },
  presetRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  preset: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  presetText: {
    fontSize: 11,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: Radius.sm,
  },
  actionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  footerHint: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 17,
    marginTop: -6,
  },
});
