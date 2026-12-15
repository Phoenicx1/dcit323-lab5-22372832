// Given: the pure functions from Lab 4. Use them; do not change them.
import { CATEGORIES } from "./types.ts";
import type { Category, Expense, ExpenseDraft, Summary } from "./types.ts";

export function parseAmount(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const amount = Number(trimmed);
  return amount > 0 ? amount : null;
}

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function addExpense(
  expenses: readonly Expense[],
  draft: ExpenseDraft,
): Expense[] {
  const nextId = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;
  return [...expenses, { id: nextId, ...draft }];
}

export function removeExpense(expenses: readonly Expense[], id: number): Expense[] {
  return expenses.filter((e) => e.id !== id);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function totalSpent(expenses: readonly Expense[]): number {
  return round2(expenses.reduce((sum, e) => sum + e.amount, 0));
}

export function totalByCategory(expenses: readonly Expense[]): Record<Category, number> {
  const totals = { food: 0, transport: 0, rent: 0, school: 0, other: 0 };
  for (const e of expenses) {
    totals[e.category] = round2(totals[e.category] + e.amount);
  }
  return totals;
}

export function filterByMonth(expenses: readonly Expense[], month: string): Expense[] {
  return expenses.filter((e) => e.date.startsWith(month + "-"));
}

export function summarize(expenses: readonly Expense[]): Summary {
  return { total: totalSpent(expenses), byCategory: totalByCategory(expenses) };
}

export function formatCedis(amount: number): string {
  return (
    "GH₵ " +
    amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
