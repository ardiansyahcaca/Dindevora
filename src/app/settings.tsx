import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  backupFileName,
  buildBackupJson,
  buildTransactionsCsv,
  csvFileName,
  parseBackup,
  type BackupPayload,
} from '@/lib/backup';
import { saveExportFile } from '@/lib/export-file';
import { formatRupiah } from '@/lib/format';
import { pickBackupFile } from '@/lib/import-file';
import { useTransactions } from '@/lib/store';

type Busy = 'json' | 'csv' | 'import' | null;
type Notice = { kind: 'success' | 'error'; text: string };
type PendingBackup = { data: BackupPayload; name: string };

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions, budget, restoreData } = useTransactions();

  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState<PendingBackup | null>(null);

  const canExport = transactions.length > 0 || budget > 0;
  const exportDisabled = !canExport || busy !== null;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  async function handleExport(kind: 'json' | 'csv') {
    if (busy || !canExport) return;

    setBusy(kind);
    setNotice(null);

    const result =
      kind === 'json'
        ? await saveExportFile({
            fileName: backupFileName(),
            content: buildBackupJson(transactions, budget),
            mimeType: 'application/json',
            dialogTitle: 'Simpan backup Dindevora',
          })
        : await saveExportFile({
            fileName: csvFileName(),
            content: buildTransactionsCsv(transactions),
            mimeType: 'text/csv',
            dialogTitle: 'Simpan transaksi Dindevora',
          });

    setBusy(null);

    if (result.error) {
      setNotice({ kind: 'error', text: result.error });
      return;
    }

    setNotice({
      kind: 'success',
      text:
        kind === 'json'
          ? 'Backup JSON dibuat. Simpan filenya agar data aman.'
          : 'File CSV dibuat. Bisa dibuka di Excel atau Google Sheets.',
    });
  }

  async function handlePickBackup() {
    if (busy) return;

    setBusy('import');
    setNotice(null);
    setPending(null);

    const picked = await pickBackupFile();

    if (picked.error) {
      setBusy(null);
      setNotice({ kind: 'error', text: picked.error });
      return;
    }

    if (picked.raw === null) {
      setBusy(null);
      return;
    }

    const parsed = parseBackup(picked.raw);
    setBusy(null);

    if (!parsed.data) {
      setNotice({ kind: 'error', text: parsed.error ?? 'Backup tidak bisa dibaca.' });
      return;
    }

    setPending({ data: parsed.data, name: picked.name ?? 'backup.json' });
  }

  async function handleRestore() {
    if (!pending || busy) return;

    setBusy('import');
    const result = await restoreData(pending.data);
    setBusy(null);

    if (result.error) {
      setNotice({ kind: 'error', text: result.error });
      return;
    }

    const count = pending.data.transactions.length;
    const budgetText =
      pending.data.budget > 0 ? ` dan budget ${formatRupiah(pending.data.budget)}` : '';
    setPending(null);
    setNotice({
      kind: 'success',
      text: `Data dipulihkan: ${count} transaksi${budgetText}.`,
    });
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 10,
        paddingHorizontal: Spacing.three,
        paddingBottom: insets.bottom + Spacing.five,
        gap: Spacing.three,
      }}
      showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInDown.duration(380)} style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={goBack}
          hitSlop={8}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}>
          <Text style={[styles.backIcon, { color: theme.text }]}>‹</Text>
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text }]}>Pengaturan</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Data & penyimpanan
          </Text>
        </View>
      </Animated.View>

      {notice ? (
        <Animated.View
          entering={FadeInDown.duration(260)}
          style={[
            styles.notice,
            {
              backgroundColor:
                notice.kind === 'success' ? theme.incomeSoft : theme.expenseSoft,
            },
          ]}>
          <Text
            style={[
              styles.noticeText,
              { color: notice.kind === 'success' ? theme.income : theme.expense },
            ]}>
            {notice.text}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup pesan"
            onPress={() => setNotice(null)}
            hitSlop={10}>
            <Text
              style={[
                styles.noticeClose,
                { color: notice.kind === 'success' ? theme.income : theme.expense },
              ]}>
              ✕
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(60).duration(400)} style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          CADANGKAN DATA
        </Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <DataRow
            badge="JSON"
            title="Backup lengkap"
            description="Semua transaksi dan budget dalam satu file. Bisa dipulihkan kapan saja."
            action={busy === 'json' ? <ActivityIndicator size="small" color={theme.accent} /> : 'Ekspor'}
            disabled={exportDisabled}
            onPress={() => void handleExport('json')}
            divider
          />
          <DataRow
            badge="CSV"
            title="Data transaksi"
            description="Satu baris per transaksi, cocok untuk Excel atau Google Sheets."
            action={busy === 'csv' ? <ActivityIndicator size="small" color={theme.accent} /> : 'Ekspor'}
            disabled={exportDisabled}
            onPress={() => void handleExport('csv')}
          />
        </View>
        <Text style={[styles.sectionHint, { color: theme.textSecondary }]}>
          {canExport
            ? 'Backup JSON adalah cara aman memindahkan data ke perangkat baru.'
            : 'Belum ada data untuk diekspor. Catat transaksi pertamamu dulu.'}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(400)} style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          PULIHKAN DATA
        </Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <DataRow
            badge="JSON"
            title="Impor backup"
            description="Pilih file backup JSON hasil ekspor untuk mengganti data saat ini."
            action={busy === 'import' ? <ActivityIndicator size="small" color={theme.accent} /> : 'Pilih file'}
            disabled={busy !== null}
            onPress={() => void handlePickBackup()}
          />
        </View>

        {pending ? (
          <Animated.View
            entering={FadeInDown.duration(280)}
            style={[
              styles.confirmCard,
              { backgroundColor: theme.accentSoft, borderColor: theme.accent },
            ]}>
            <Text style={[styles.confirmTitle, { color: theme.text }]}>
              Ganti semua data dengan backup ini?
            </Text>
            <Text style={[styles.confirmDetail, { color: theme.textSecondary }]}>
              {pending.data.transactions.length} transaksi
              {pending.data.budget > 0
                ? ` • budget ${formatRupiah(pending.data.budget)}`
                : ' • budget belum diatur'}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.confirmFile, { color: theme.textSecondary }]}>
              {pending.name}
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setPending(null)}
                disabled={busy !== null}
                style={({ pressed }) => [
                  styles.confirmButton,
                  {
                    borderColor: theme.accent,
                    opacity: pressed || busy !== null ? 0.6 : 1,
                  },
                ]}>
                <Text style={[styles.confirmButtonText, { color: theme.accent }]}>Batal</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleRestore()}
                disabled={busy !== null}
                style={({ pressed }) => [
                  styles.confirmButton,
                  {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                    opacity: pressed || busy !== null ? 0.7 : 1,
                  },
                ]}>
                <Text style={[styles.confirmButtonText, { color: theme.onAccent }]}>
                  Ganti data
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        ) : null}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(180).duration(400)} style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
          PENYIMPANAN
        </Text>
        <View style={[styles.card, styles.storageCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.storageRow}>
            <Text style={[styles.storageLabel, { color: theme.textSecondary }]}>
              Transaksi tersimpan
            </Text>
            <Text style={[styles.storageValue, { color: theme.text }]}>
              {transactions.length}
            </Text>
          </View>
          <View style={styles.storageRow}>
            <Text style={[styles.storageLabel, { color: theme.textSecondary }]}>
              Budget bulanan
            </Text>
            <Text style={[styles.storageValue, { color: theme.text }]}>
              {budget > 0 ? formatRupiah(budget) : 'Belum diatur'}
            </Text>
          </View>
          <Text style={[styles.storageNote, { color: theme.textSecondary }]}>
            Data hanya tersimpan di perangkat ini. Menghapus aplikasi akan menghapus
            datanya, kecuali backup aplikasi di perangkat aktif. Ekspor backup secara
            berkala supaya aman.
          </Text>
        </View>
      </Animated.View>
    </ScrollView>
  );
}

function DataRow({
  badge,
  title,
  description,
  action,
  disabled,
  onPress,
  divider,
}: {
  badge: string;
  title: string;
  description: string;
  action: ReactNode;
  disabled: boolean;
  onPress: () => void;
  divider?: boolean;
}) {
  const theme = useTheme();

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          { opacity: disabled ? 0.45 : pressed ? 0.65 : 1 },
        ]}>
        <View style={[styles.badge, { backgroundColor: theme.accentSoft }]}>
          <Text style={[styles.badgeText, { color: theme.accent }]}>{badge}</Text>
        </View>
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.rowDescription, { color: theme.textSecondary }]}>
            {description}
          </Text>
        </View>
        <View style={styles.rowAction}>
          {typeof action === 'string' ? (
            <Text
              style={[
                styles.rowActionText,
                { color: disabled ? theme.textSecondary : theme.accent },
              ]}>
              {action}
            </Text>
          ) : (
            action
          )}
        </View>
      </Pressable>
      {divider ? (
        <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.one,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
    marginTop: -2,
  },
  headerText: {
    gap: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    borderRadius: Radius.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  noticeClose: {
    fontSize: 12,
    fontWeight: '800',
  },
  section: {
    gap: Spacing.two,
  },
  sectionLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginLeft: Spacing.one,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  badge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  rowDescription: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
  },
  rowAction: {
    minWidth: 56,
    alignItems: 'flex-end',
  },
  rowActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.three + 42 + Spacing.two + 4,
  },
  sectionHint: {
    fontSize: 10.5,
    fontWeight: '500',
    lineHeight: 15,
    marginHorizontal: Spacing.one,
  },
  confirmCard: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  confirmTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  confirmDetail: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  confirmFile: {
    fontSize: 10.5,
    fontWeight: '500',
    marginBottom: Spacing.two,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  confirmButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  confirmButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  storageCard: {
    padding: Spacing.three,
    gap: Spacing.two,
  },
  storageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storageLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  storageValue: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  storageNote: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 16,
    marginTop: Spacing.one,
  },
});
