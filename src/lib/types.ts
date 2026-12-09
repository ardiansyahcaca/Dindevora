export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  /** Always a positive number of rupiah. */
  amount: number;
  /** Free-text description typed by the user, e.g. "Makan siang". */
  activity: string;
  /** Local calendar day, formatted as `YYYY-MM-DD`. */
  date: string;
  createdAt: number;
}

export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>;

export interface Totals {
  income: number;
  expense: number;
  balance: number;
}
