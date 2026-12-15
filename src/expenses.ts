import type { Category, Expense, ExpensePatch } from "./types.ts";

export function findExpense(
  expenses: readonly Expense[],
  idText: string
): Expense | undefined {
  if (!/^\d+$/.test(idText)) return undefined;

  const id = Number(idText);
  return expenses.find(expense => expense.id === id);
}

export function updateExpense(
  expenses: readonly Expense[],
  id: number,
  patch: ExpensePatch
): Expense[] {
  return expenses.map(expense =>
    expense.id === id ? { ...expense, ...patch, id } : expense
  );
}

export function filterExpenses(
  expenses: readonly Expense[],
  filters: { category?: Category | undefined; month?: string | undefined }
): Expense[] {
  return expenses.filter(expense =>
    (filters.category === undefined || expense.category === filters.category) &&
    (filters.month === undefined || expense.date.startsWith(filters.month + "-"))
  );
}