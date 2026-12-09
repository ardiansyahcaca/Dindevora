import { normalizeActivity } from '@/lib/activity';
import { isoDate } from '@/lib/format';
import type { Transaction, TransactionType } from '@/lib/types';

const LEGACY_CATEGORY_LABELS: Record<string, string> = {
  food: 'Makanan',
  transport: 'Transport',
  shopping: 'Belanja',
  fun: 'Hiburan',
  bills: 'Tagihan',
  health: 'Kesehatan',
  education: 'Edukasi',
  'other-expense': 'Lainnya',
  salary: 'Gaji',
  bonus: 'Bonus',
  freelance: 'Freelance',
  investment: 'Investasi',
  gift: 'Hadiah',
  'other-income': 'Lainnya',
};

function activityFromRecord(item: Record<string, unknown>): string {
  if (typeof item.activity === 'string' && item.activity.trim().length > 0) {
    return normalizeActivity(item.activity);
  }
  if (typeof item.note === 'string' && item.note.trim().length > 0) {
    return normalizeActivity(item.note);
  }
  if (typeof item.category === 'string') {
    return LEGACY_CATEGORY_LABELS[item.category] ?? 'Lainnya';
  }
  return 'Tanpa keterangan';
}

/**
 * Reads both the new shape and the old category/note shape. Returns `null`
 * when the value is not a list at all, so callers can distinguish a broken
 * file from a valid list that happens to be empty.
 */
export function parseTransactionsValue(value: unknown): Transaction[] | null {
  if (!Array.isArray(value)) return null;

  const result: Transaction[] = [];
  const seenIds = new Set<string>();

  value.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') return;
    const item = entry as Record<string, unknown>;

    if (item.type !== 'income' && item.type !== 'expense') return;
    const type: TransactionType = item.type;

    const amount = Number(item.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    const date =
      typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
        ? item.date
        : isoDate();

    const createdAtValue = Number(item.createdAt);
    const id =
      typeof item.id === 'string' && item.id.length > 0
        ? item.id
        : `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;

    if (seenIds.has(id)) return;
    seenIds.add(id);

    result.push({
      id,
      type,
      amount: Math.round(amount),
      activity: activityFromRecord(item),
      date,
      createdAt: Number.isFinite(createdAtValue) ? createdAtValue : Date.now() - index,
    });
  });

  return result;
}

export function parseTransactions(raw: string): Transaction[] | null {
  try {
    return parseTransactionsValue(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * Accepts a plain number (current shape) or a record of per-category limits
 * (version 1), which is summed into one budget.
 */
export function parseBudgetValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.round(value);
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const amount = Number(value);
    if (Number.isFinite(amount) && amount >= 0) return Math.round(amount);
  }

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const total = Object.values(value as Record<string, unknown>).reduce<number>(
      (sum, entry) => {
        const amount = Number(entry);
        return Number.isFinite(amount) && amount > 0 ? sum + amount : sum;
      },
      0,
    );
    return Math.round(total);
  }

  return null;
}

export function parseBudget(raw: string): number | null {
  try {
    return parseBudgetValue(JSON.parse(raw));
  } catch {
    return null;
  }
}
