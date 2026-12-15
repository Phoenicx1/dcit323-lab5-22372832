import { CATEGORIES } from "./types.ts";
import { isCategory } from "./logic.ts";
import type { Category, ExpenseDraft, ExpensePatch, Result } from "./types.ts";

export const MESSAGES = {
  notObject: "Body must be a JSON object",
  amount: "amount must be a positive number with at most 2 decimal places",
  category: `category must be one of: ${CATEGORIES.join(", ")}`,
  note: "note must be a string of at most 100 characters",
  date: "date must be a real date like 2026-12-09",
  month: "month must look like 2026-12",
  emptyPatch: "Body must change at least one of: amount, category, note, date",
  limit: "limit must be a positive number with at most 2 decimal places",
} as const;

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isMoney(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0 &&
    Math.abs(value * 100 - Math.round(value * 100)) < 1e-8
  );
}

export function isRealDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isMonth(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export function validateDraft(body: unknown, currentDate: string): Result<ExpenseDraft> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: MESSAGES.notObject };
  }

  const data = body as Record<string, unknown>;

  if (!isMoney(data.amount)) return { ok: false, error: MESSAGES.amount };
  if (typeof data.category !== "string" || !isCategory(data.category)) {
    return { ok: false, error: MESSAGES.category };
  }

  const note = data.note === undefined ? "" : data.note;
  if (typeof note !== "string" || note.length > 100) {
    return { ok: false, error: MESSAGES.note };
  }

  const date = data.date === undefined ? currentDate : data.date;
  if (!isRealDate(date)) return { ok: false, error: MESSAGES.date };

  return {
    ok: true,
    value: {
      amount: data.amount,
      category: data.category,
      note: note.trim(),
      date,
    },
  };
}

export function validatePatch(body: unknown): Result<ExpensePatch> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: MESSAGES.notObject };
  }

  const data = body as Record<string, unknown>;
  const patch: ExpensePatch = {};

  if (data.amount !== undefined) {
    if (!isMoney(data.amount)) return { ok: false, error: MESSAGES.amount };
    patch.amount = data.amount;
  }

  if (data.category !== undefined) {
    if (typeof data.category !== "string" || !isCategory(data.category)) {
      return { ok: false, error: MESSAGES.category };
    }
    patch.category = data.category;
  }

  if (data.note !== undefined) {
    if (typeof data.note !== "string" || data.note.length > 100) {
      return { ok: false, error: MESSAGES.note };
    }
    patch.note = data.note.trim();
  }

  if (data.date !== undefined) {
    if (!isRealDate(data.date)) return { ok: false, error: MESSAGES.date };
    patch.date = data.date;
  }

  if (Object.keys(patch).length === 0) {
    return { ok: false, error: MESSAGES.emptyPatch };
  }

  return { ok: true, value: patch };
}

export function validateLimit(body: unknown): Result<number> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: MESSAGES.notObject };
  }

  const data = body as Record<string, unknown>;
  if (!isMoney(data.limit)) return { ok: false, error: MESSAGES.limit };

  return { ok: true, value: data.limit };
}

export function parseCategory(value: string): Result<Category> {
  if (!isCategory(value)) return { ok: false, error: MESSAGES.category };
  return { ok: true, value };
}