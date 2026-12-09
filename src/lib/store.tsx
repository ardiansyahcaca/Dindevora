import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { normalizeActivity } from '@/lib/activity';
import { isSameMonth } from '@/lib/format';
import { parseBudget, parseTransactions } from '@/lib/persistence';
import type { NewTransaction, Totals, Transaction } from '@/lib/types';

const TRANSACTIONS_KEY = 'dindevora.transactions.v2';
const BUDGET_KEY = 'dindevora.budget.v2';

// Data from the first version (categories + notes) is migrated automatically.
const LEGACY_TRANSACTIONS_KEY = 'dindevora.transactions.v1';
const LEGACY_BUDGET_KEY = 'dindevora.budgets.v1';

type MutationResult = { error: string | null };

type RestorePayload = {
  transactions: Transaction[];
  budget: number;
};

type TransactionContextValue = {
  transactions: Transaction[];
  /** One monthly spending limit, applied to every month. 0 means not set. */
  budget: number;
  ready: boolean;
  addTransaction: (input: NewTransaction) => Promise<MutationResult>;
  updateTransaction: (id: string, patch: NewTransaction) => Promise<MutationResult>;
  removeTransaction: (id: string) => Promise<MutationResult>;
  setBudget: (amount: number) => Promise<MutationResult>;
  /** Replaces every transaction and the budget, e.g. when restoring a backup. */
  restoreData: (payload: RestorePayload) => Promise<MutationResult>;
  totals: Totals;
  monthTotals: Totals;
};

const TransactionContext = createContext<TransactionContextValue | null>(null);

function summarize(list: Transaction[]): Totals {
  let income = 0;
  let expense = 0;
  for (const item of list) {
    if (item.type === 'income') income += item.amount;
    else expense += item.amount;
  }
  return { income, expense, balance: income - expense };
}

export function TransactionProvider({ children }: PropsWithChildren) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudgetValue] = useState(0);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      let nextTransactions: Transaction[] = [];
      let nextBudget = 0;

      try {
        const [transactionsRaw, budgetRaw] = await Promise.all([
          AsyncStorage.getItem(TRANSACTIONS_KEY),
          AsyncStorage.getItem(BUDGET_KEY),
        ]);

        const parsedTransactions = transactionsRaw ? parseTransactions(transactionsRaw) : null;
        if (parsedTransactions) {
          nextTransactions = parsedTransactions;
        } else {
          const legacy = await AsyncStorage.getItem(LEGACY_TRANSACTIONS_KEY);
          if (legacy) nextTransactions = parseTransactions(legacy) ?? [];
        }

        const parsedBudget = budgetRaw ? parseBudget(budgetRaw) : null;
        if (parsedBudget !== null) {
          nextBudget = parsedBudget;
        } else {
          const legacy = await AsyncStorage.getItem(LEGACY_BUDGET_KEY);
          if (legacy) nextBudget = parseBudget(legacy) ?? 0;
        }
      } catch {
        // A broken storage entry should never block the app.
      }

      if (cancelled) return;

      setTransactions(nextTransactions);
      setBudgetValue(nextBudget);
      hydrated.current = true;
      setReady(true);
    }

    hydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions)).catch(() => {
      // Persisting is best effort; the in-memory state stays authoritative.
    });
  }, [transactions]);

  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budget)).catch(() => {
      // Persisting is best effort.
    });
  }, [budget]);

  const addTransaction = useCallback(async (input: NewTransaction): Promise<MutationResult> => {
    const activity = normalizeActivity(input.activity);
    if (!activity) return { error: 'Aktivitas wajib diisi.' };
    if (!(input.amount > 0)) return { error: 'Nominal harus lebih dari 0.' };

    setTransactions((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type: input.type,
        amount: Math.round(input.amount),
        activity,
        date: input.date,
        createdAt: Date.now(),
      },
      ...current,
    ]);

    return { error: null };
  }, []);

  const updateTransaction = useCallback(
    async (id: string, patch: NewTransaction): Promise<MutationResult> => {
      const activity = normalizeActivity(patch.activity);
      if (!activity) return { error: 'Aktivitas wajib diisi.' };
      if (!(patch.amount > 0)) return { error: 'Nominal harus lebih dari 0.' };

      setTransactions((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                type: patch.type,
                amount: Math.round(patch.amount),
                activity,
                date: patch.date,
              }
            : item,
        ),
      );

      return { error: null };
    },
    [],
  );

  const removeTransaction = useCallback(async (id: string): Promise<MutationResult> => {
    setTransactions((current) => current.filter((item) => item.id !== id));
    return { error: null };
  }, []);

  const setBudget = useCallback(async (amount: number): Promise<MutationResult> => {
    setBudgetValue(Math.max(0, Math.round(amount)));
    return { error: null };
  }, []);

  const restoreData = useCallback(async (payload: RestorePayload): Promise<MutationResult> => {
    setTransactions(payload.transactions);
    setBudgetValue(Math.max(0, Math.round(payload.budget)));
    return { error: null };
  }, []);

  const value = useMemo<TransactionContextValue>(() => {
    const sorted = [...transactions].sort(
      (a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1),
    );
    return {
      transactions: sorted,
      budget,
      ready,
      addTransaction,
      updateTransaction,
      removeTransaction,
      setBudget,
      restoreData,
      totals: summarize(sorted),
      monthTotals: summarize(sorted.filter((item) => isSameMonth(item.date))),
    };
  }, [
    transactions,
    budget,
    ready,
    addTransaction,
    updateTransaction,
    removeTransaction,
    setBudget,
    restoreData,
  ]);

  return <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>;
}

export function useTransactions(): TransactionContextValue {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used inside a TransactionProvider');
  }
  return context;
}
