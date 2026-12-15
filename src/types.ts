// Given: the types from Lab 4, plus the new ones for Lab 5. Do not change them.

export const CATEGORIES = ["food", "transport", "rent", "school", "other"] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Expense {
  id: number;
  amount: number;
  category: Category;
  note: string;
  date: string;
}

export type ExpenseDraft = Omit<Expense, "id">;

export type ExpensePatch = Partial<ExpenseDraft>;

export type Summary = {
  total: number;
  byCategory: Record<Category, number>;
};

// New in Lab 5

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export interface Budget {
  category: Category;
  limit: number;
}

export interface BudgetStatus {
  category: Category;
  limit: number;
  spent: number;
  remaining: number;
  overBudget: boolean;
}

// Where an app keeps its data. Tests pass their own temporary files.
export interface AppOptions {
  expensesFile?: string;
  budgetsFile?: string;
}
