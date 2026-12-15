// Given: saving and loading expenses, from Lab 4.
// Part 3: write isBudget, loadBudgets and saveBudgets at the bottom.
// Everything above Part 3 is given and works: use it, do not change it.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { isCategory } from "./logic.ts";
import type { Budget, Expense } from "./types.ts";

const projectRoot = path.join(import.meta.dirname, "..");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2) + "\n");
}

export function dataFile(): string {
  return process.env.EXPENSES_FILE ?? path.join(projectRoot, "data", "expenses.json");
}

export function isExpense(value: unknown): value is Expense {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    Number.isInteger(v.id) &&
    v.id > 0 &&
    typeof v.amount === "number" &&
    v.amount > 0 &&
    typeof v.category === "string" &&
    isCategory(v.category) &&
    typeof v.note === "string" &&
    typeof v.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(v.date)
  );
}

export async function loadExpenses(file: string = dataFile()): Promise<Expense[]> {
  const data: unknown = await readJson<unknown>(file, []);
  if (!Array.isArray(data)) return [];
  return data.filter(isExpense);
}

export async function saveExpenses(
  expenses: readonly Expense[],
  file: string = dataFile(),
): Promise<void> {
  await writeJson(file, expenses);
}

// ---------- Part 3: write these three ----------

// Given: where budgets are saved.
export function budgetsFile(): string {
  return process.env.BUDGETS_FILE ?? path.join(projectRoot, "data", "budgets.json");
}

// Type guard: an object with a valid category and a limit above 0.
export function isBudget(value: unknown): value is Budget {
  if (typeof value !== "object" || value === null) return false;

  const v = value as Record<string, unknown>;

  return (
    typeof v.category === "string" &&
    isCategory(v.category) &&
    typeof v.limit === "number" &&
    Number.isFinite(v.limit) &&
    v.limit > 0 &&
    Math.abs(v.limit * 100 - Math.round(v.limit * 100)) < 1e-8
  );
}

export async function loadBudgets(file: string = budgetsFile()): Promise<Budget[]> {
  const data: unknown = await readJson<unknown>(file, []);

  if (!Array.isArray(data)) return [];

  return data.filter(isBudget);
}

export async function saveBudgets(
  budgets: readonly Budget[],
  file: string = budgetsFile(),
): Promise<void> {
  await writeJson(file, budgets);
}