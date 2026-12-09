import type { Transaction, TransactionType } from '@/lib/types';

/** Stable palette used for activity dots, donut slices, and progress bars. */
export const ACTIVITY_COLORS = [
  '#7C6CF6',
  '#3B9EFF',
  '#2BB6A3',
  '#34B36B',
  '#E0A11B',
  '#F07A3A',
  '#E85C95',
  '#9B6CF6',
  '#7D879E',
] as const;

const DEFAULT_SUGGESTIONS: Record<TransactionType, string[]> = {
  expense: ['Makan', 'Transport', 'Belanja', 'Tagihan', 'Kopi', 'Bensin'],
  income: ['Gaji', 'Bonus', 'Freelance', 'Investasi', 'Hadiah'],
};

/** Trims and collapses whitespace without changing the user's wording. */
export function normalizeActivity(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/** Case-insensitive key so "Makan" and "makan " count as one activity. */
export function activityKey(value: string): string {
  return normalizeActivity(value).toLocaleLowerCase('id-ID');
}

/** Deterministic color, so the same activity keeps the same color everywhere. */
export function colorForActivity(value: string): string {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return ACTIVITY_COLORS[hash % ACTIVITY_COLORS.length];
}

/**
 * Recent activities typed by the user, then a few starter ideas.
 * Suggestions are shortcuts, never fixed categories.
 */
export function activitySuggestions(
  type: TransactionType,
  transactions: Transaction[],
  limit = 8,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of transactions) {
    if (item.type !== type) continue;
    const key = activityKey(item.activity);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(normalizeActivity(item.activity));
    if (result.length >= limit) return result;
  }

  for (const suggestion of DEFAULT_SUGGESTIONS[type]) {
    const key = activityKey(suggestion);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(suggestion);
    if (result.length >= limit) break;
  }

  return result;
}
