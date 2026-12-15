import test from "node:test";
import assert from "node:assert/strict";

import {
  parseAmount,
  addExpense,
  totalSpent,
  filterByMonth,
} from "./logic.ts";

import {
  upsertBudget,
  removeBudget,
  budgetStatus,
} from "./budgets.ts";

import {
  validateDraft,
  validatePatch,
  isRealDate,
} from "./validate.ts";

import type { Expense, Budget } from "./types.ts";

const expenses: Expense[] = [
  {
    id: 1,
    amount: 25.5,
    category: "food",
    note: "Lunch",
    date: "2026-12-02",
  },
  {
    id: 2,
    amount: 100,
    category: "rent",
    note: "Room",
    date: "2026-12-03",
  },
  {
    id: 3,
    amount: 10,
    category: "food",
    note: "Snack",
    date: "2026-11-15",
  },
];

test("parseAmount accepts valid positive amounts", () => {
  assert.equal(parseAmount("25.50"), 25.5);
  assert.equal(parseAmount("10"), 10);
});

test("parseAmount rejects invalid amounts", () => {
  assert.equal(parseAmount("0"), null);
  assert.equal(parseAmount("-5"), null);
  assert.equal(parseAmount("2.999"), null);
  assert.equal(parseAmount("abc"), null);
});

test("addExpense creates a new expense with the next ID", () => {
  const result = addExpense(expenses, {
    amount: 5,
    category: "food",
    note: "Tea",
    date: "2026-12-04",
  });

  assert.equal(result.length, 4);
  assert.equal(result[3].id, 4);
});

test("totalSpent calculates the total", () => {
  assert.equal(totalSpent(expenses), 135.5);
});

test("filterByMonth returns only expenses in that month", () => {
  assert.equal(filterByMonth(expenses, "2026-12").length, 2);
});

test("validateDraft accepts a valid expense", () => {
  const result = validateDraft(
    {
      amount: 20,
      category: "food",
      note: "Dinner",
      date: "2026-12-10",
    },
    "2026-12-15",
  );

  assert.equal(result.ok, true);
});

test("validateDraft rejects an invalid expense", () => {
  const result = validateDraft(
    {
      amount: -20,
      category: "food",
    },
    "2026-12-15",
  );

  assert.equal(result.ok, false);
});

test("validatePatch rejects an empty update", () => {
  const result = validatePatch({});
  assert.equal(result.ok, false);
});

test("isRealDate rejects impossible dates", () => {
  assert.equal(isRealDate("2026-02-30"), false);
  assert.equal(isRealDate("2026-12-15"), true);
});

test("upsertBudget adds and replaces budgets in category order", () => {
  const initial: Budget[] = [
    { category: "rent", limit: 500 },
  ];

  const result = upsertBudget(initial, {
    category: "food",
    limit: 100,
  });

  assert.deepEqual(
    result.map(item => item.category),
    ["food", "rent"],
  );

  const replaced = upsertBudget(result, {
    category: "food",
    limit: 150,
  });

  assert.equal(replaced.length, 2);
  assert.equal(replaced[0].limit, 150);
});

test("removeBudget removes the selected category", () => {
  const result = removeBudget(
    [
      { category: "food", limit: 100 },
      { category: "rent", limit: 500 },
    ],
    "food",
  );

  assert.equal(result.length, 1);
  assert.equal(result[0].category, "rent");
});

test("budgetStatus calculates monthly spending and remaining budget", () => {
  const result = budgetStatus(
    expenses,
    [{ category: "food", limit: 20 }],
    "2026-12",
  );

  assert.deepEqual(result, [
    {
      category: "food",
      limit: 20,
      spent: 25.5,
      remaining: -5.5,
      overBudget: true,
    },
  ]);
});