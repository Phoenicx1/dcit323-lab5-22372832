import { CATEGORIES } from "./types.ts";
import type { Budget, BudgetStatus, Category, Expense } from "./types.ts";

export function upsertBudget(
  budgets: readonly Budget[],
  budget: Budget,
): Budget[] {
  const updated = [
    ...budgets.filter(item => item.category !== budget.category),
    budget,
  ];

  return updated.sort(
    (a, b) =>
      CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
  );
}

export function removeBudget(
  budgets: readonly Budget[],
  category: Category,
): Budget[] {
  return budgets.filter(item => item.category !== category);
}

export function budgetStatus(
  expenses: readonly Expense[],
  budgets: readonly Budget[],
  month: string,
): BudgetStatus[] {
  return [...budgets]
    .sort(
      (a, b) =>
        CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
    )
    .map(budget => {
      const spent = expenses
        .filter(
          expense =>
            expense.category === budget.category &&
            expense.date.startsWith(month + "-"),
        )
        .reduce((total, expense) => total + expense.amount, 0);

      const roundedSpent = Math.round(spent * 100) / 100;
      const remaining =
        Math.round((budget.limit - roundedSpent) * 100) / 100;

      return {
        category: budget.category,
        limit: budget.limit,
        spent: roundedSpent,
        remaining,
        overBudget: roundedSpent > budget.limit,
      };
    });
}
