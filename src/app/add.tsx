import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Calendar } from '@/components/calendar';
import { SuccessOverlay } from '@/components/success-overlay';
import { Radius, Spacing } from '@/constants/theme';
import { useGsapValue } from '@/hooks/use-gsap-value';
import { useTheme } from '@/hooks/use-theme';
import { activitySuggestions } from '@/lib/activity';
import { formatDateFull, formatRupiah, formatWeekday, isoDate, parseISO } from '@/lib/format';
import { useTransactions } from '@/lib/store';
import type { TransactionType } from '@/lib/types';

const MAX_ACTIVITY = 80;

export default function AddScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { addTransaction, updateTransaction, transactions } = useTransactions();

  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = id ? transactions.find((item) => item.id === id) : undefined;

  const [type, setType] = useState<TransactionType>(editing?.type ?? 'expense');
  const [digits, setDigits] = useState(editing ? String(editing.amount) : '');
  const [activity, setActivity] = useState(editing?.activity ?? '');
  const [date, setDate] = useState(editing?.date ?? isoDate());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const amount = Number(digits || '0');
  const accent = type === 'income' ? theme.income : theme.expense;

  const suggestions = useMemo(() => {
    const current = activity.trim().toLowerCase();
    return activitySuggestions(type, transactions)
      .filter((suggestion) => suggestion.toLowerCase() !== current)
      .slice(0, 8);
  }, [activity, transactions, type]);

  const [toggleWidth, setToggleWidth] = useState(0);
  const toggle = useGsapValue({
    to: type === 'income' ? 1 : 0,
    replayKey: type,
    duration: 0.55,
    ease: 'elastic.out(1, 0.55)',
  });

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: toggle.value * Math.max(0, (toggleWidth - 8) / 2) }],
  }));

  const canSave = amount > 0 && activity.trim().length > 0 && !submitting;

  function changeType(next: TransactionType) {
    if (next === type) return;
    setType(next);
    setError(null);
  }

  function pickSuggestion(suggestion: string) {
    setActivity(suggestion);
    setError(null);
  }

  async function handleSave() {
    if (!canSave) return;

    setSubmitting(true);
    setError(null);

    const payload = {
      type,
      amount,
      activity: activity.trim(),
      date,
    };

    const result = id
      ? await updateTransaction(id, payload)
      : await addTransaction(payload);

    if (result.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    setSaved(true);
    closeTimer.current = setTimeout(() => router.back(), 1050);
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{
            paddingTop: insets.top + 8,
            paddingHorizontal: Spacing.three,
            paddingBottom: Spacing.four,
            gap: Spacing.four,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.title, { color: theme.text }]}>
                {id ? 'Ubah transaksi' : 'Catat transaksi'}
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {id
                  ? 'Perbarui detail transaksi yang sudah ada.'
                  : 'Tulis aktivitasnya dengan kata-katamu sendiri.'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              onPress={() => router.back()}
              hitSlop={10}
              style={[
                styles.closeButton,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}>
              <Text style={[styles.closeText, { color: theme.textSecondary }]}>✕</Text>
            </Pressable>
          </View>

          <Animated.View entering={FadeInDown.duration(360)}>
            <View
              onLayout={(event) => setToggleWidth(event.nativeEvent.layout.width)}
              style={[
                styles.toggle,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}>
              {toggleWidth > 0 ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.togglePill,
                    {
                      width: Math.max(0, (toggleWidth - 8) / 2),
                      backgroundColor: type === 'income' ? theme.incomeSoft : theme.expenseSoft,
                      borderColor: accent,
                    },
                    pillStyle,
                  ]}
                />
              ) : null}

              {(['expense', 'income'] as const).map((key) => {
                const active = type === key;
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityState={active ? { selected: true } : {}}
                    onPress={() => changeType(key)}
                    style={styles.toggleItem}>
                    <Text
                      style={[
                        styles.toggleLabel,
                        {
                          color: active
                            ? key === 'income'
                              ? theme.income
                              : theme.expense
                            : theme.textSecondary,
                        },
                      ]}>
                      {key === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(60).duration(360)}
            style={[styles.amountCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Nominal</Text>
            <View style={styles.amountRow}>
              <Text style={[styles.currency, { color: accent }]}>Rp</Text>
              <TextInput
                value={digits ? formatRupiah(amount, { symbol: false }) : ''}
                onChangeText={(text) => setDigits(text.replace(/\D/g, '').slice(0, 12))}
                keyboardType="number-pad"
                inputMode="numeric"
                placeholder="0"
                placeholderTextColor={theme.textSecondary}
                selectionColor={theme.accent}
                style={[styles.amountInput, { color: theme.text }]}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(110).duration(360)} style={styles.block}>
            <View style={styles.labelRow}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>Aktivitas</Text>
              <Text style={[styles.charCount, { color: theme.textSecondary }]}>
                {activity.length}/{MAX_ACTIVITY}
              </Text>
            </View>

            <TextInput
              value={activity}
              onChangeText={(text) => {
                setActivity(text);
                setError(null);
              }}
              placeholder={
                type === 'income'
                  ? 'Contoh: Gaji bulanan, bonus proyek…'
                  : 'Contoh: Makan siang, bensin, belanja…'
              }
              placeholderTextColor={theme.textSecondary}
              selectionColor={theme.accent}
              maxLength={MAX_ACTIVITY}
              returnKeyType="done"
              style={[
                styles.activityInput,
                { backgroundColor: theme.card, borderColor: theme.border, color: theme.text },
              ]}
            />

            {suggestions.length > 0 ? (
              <View style={styles.suggestionWrap}>
                <Text style={[styles.suggestionLabel, { color: theme.textSecondary }]}>
                  Pilihan cepat
                </Text>
                <View style={styles.chipRow}>
                  {suggestions.map((suggestion) => (
                    <Pressable
                      key={suggestion}
                      accessibilityRole="button"
                      accessibilityLabel={`Gunakan aktivitas ${suggestion}`}
                      onPress={() => pickSuggestion(suggestion)}
                      style={({ pressed }) => [
                        styles.chip,
                        {
                          backgroundColor: theme.backgroundSelected,
                          borderColor: theme.border,
                          opacity: pressed ? 0.65 : 1,
                        },
                      ]}>
                      <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                        + {suggestion}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(160).duration(360)} style={styles.block}>
            <Text style={[styles.sectionLabel, { color: theme.text }]}>Tanggal</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pilih tanggal transaksi"
              onPress={() => setCalendarOpen((open) => !open)}
              style={[
                styles.dateField,
                {
                  backgroundColor: theme.card,
                  borderColor: calendarOpen ? theme.accent : theme.border,
                },
              ]}>
              <View style={styles.dateFieldMain}>
                <View style={[styles.dateBadge, { backgroundColor: theme.accentSoft }]}>
                  <Text style={[styles.dateBadgeText, { color: theme.accent }]}>
                    {parseISO(date).getDate()}
                  </Text>
                </View>
                <View style={styles.dateFieldText}>
                  <Text style={[styles.dateValue, { color: theme.text }]}>{formatDateFull(date)}</Text>
                  <Text style={[styles.dateHint, { color: theme.textSecondary }]}>
                    {formatWeekday(date)}
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  styles.chevron,
                  {
                    color: theme.textSecondary,
                    transform: [{ rotate: calendarOpen ? '180deg' : '0deg' }],
                  },
                ]}>
                ⌄
              </Text>
            </Pressable>

            {calendarOpen ? (
              <Calendar
                value={date}
                onChange={(next) => {
                  setDate(next);
                  setCalendarOpen(false);
                }}
              />
            ) : null}
          </Animated.View>

          {error ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: theme.expenseSoft, borderColor: theme.expense },
              ]}>
              <Text style={[styles.errorText, { color: theme.expense }]}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              paddingBottom: insets.bottom + Spacing.three,
              backgroundColor: theme.background,
              borderTopColor: theme.border,
            },
          ]}>
          <Pressable
            accessibilityRole="button"
            onPress={handleSave}
            disabled={!canSave}
            style={[
              styles.saveButton,
              { backgroundColor: theme.accent, opacity: canSave ? 1 : 0.45 },
            ]}>
            {submitting ? (
              <ActivityIndicator color={theme.onAccent} />
            ) : (
              <Text style={[styles.saveText, { color: theme.onAccent }]}>
                {id
                  ? 'Simpan perubahan'
                  : type === 'income'
                    ? 'Simpan pemasukan'
                    : 'Simpan pengeluaran'}
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <SuccessOverlay visible={saved} label={id ? 'Diperbarui!' : 'Tersimpan!'} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  closeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  toggle: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  togglePill: {
    position: 'absolute',
    top: 4,
    left: 4,
    bottom: 4,
    borderRadius: Radius.md - 4,
    borderWidth: 1,
  },
  toggleItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  amountCard: {
    padding: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  currency: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
    padding: 0,
    height: 48,
  },
  block: {
    gap: Spacing.two,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  charCount: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  activityInput: {
    height: 50,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    fontSize: 14.5,
    fontWeight: '500',
  },
  suggestionWrap: {
    gap: 6,
    paddingTop: 2,
  },
  suggestionLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  dateField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  dateFieldMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
  },
  dateBadge: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadgeText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  dateFieldText: {
    gap: 1,
  },
  dateValue: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  dateHint: {
    fontSize: 11,
    fontWeight: '500',
  },
  chevron: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: -4,
  },
  errorBox: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  footer: {
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  saveButton: {
    height: 54,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
