import { isoDate } from '@/lib/format';
import { parseBudgetValue, parseTransactionsValue } from '@/lib/persistence';
import type { Transaction } from '@/lib/types';

const BACKUP_VERSION = 2;

export type BackupPayload = {
  transactions: Transaction[];
  budget: number;
};

export function backupFileName(): string {
  return `dindevora-backup-${isoDate()}.json`;
}

export function csvFileName(): string {
  return `dindevora-transaksi-${isoDate()}.csv`;
}

/** Full backup: all transactions plus the monthly budget. */
export function buildBackupJson(transactions: Transaction[], budget: number): string {
  return JSON.stringify(
    {
      app: 'dindevora',
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      budget,
      transactions,
    },
    null,
    2,
  );
}

function escapeCsv(value: string): string {
  if (!/[",\r\n]/.test(value)) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

/** Spreadsheet-friendly export. A BOM keeps Excel happy with accented text. */
export function buildTransactionsCsv(transactions: Transaction[]): string {
  const rows: string[] = ['Tanggal,Jenis,Aktivitas,Nominal'];
  for (const item of transactions) {
    const type = item.type === 'income' ? 'Pemasukan' : 'Pengeluaran';
    rows.push(`${item.date},${type},${escapeCsv(item.activity)},${item.amount}`);
  }
  return `\uFEFF${rows.join('\r\n')}`;
}

/**
 * Accepts a full backup object or a bare array of transactions. Budget is
 * optional so files exported before the budget existed can still be restored.
 */
export function parseBackup(raw: string): {
  data: BackupPayload | null;
  error: string | null;
} {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return { data: null, error: 'File ini bukan backup JSON yang valid.' };
  }

  let transactionsValue: unknown = parsed;
  let budget = 0;

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>;
    if (!Array.isArray(record.transactions)) {
      return { data: null, error: 'Backup tidak berisi daftar transaksi.' };
    }
    transactionsValue = record.transactions;
    budget = parseBudgetValue(record.budget) ?? 0;
  }

  const transactions = parseTransactionsValue(transactionsValue);
  if (!transactions) {
    return { data: null, error: 'Daftar transaksi di dalam backup tidak dikenali.' };
  }

  if (transactions.length === 0 && budget === 0) {
    return { data: null, error: 'Backup ini kosong, tidak ada data untuk dipulihkan.' };
  }

  return { data: { transactions, budget }, error: null };
}
