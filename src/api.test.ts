import test, { before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Server } from "node:http";
import { createExpressApp } from "./express-app.ts";

let tempDir: string;
let expensesFile: string;
let budgetsFile: string;
let server: Server;
let baseUrl: string;

before(async () => {
  tempDir = await mkdtemp(join(tmpdir(), "dcit323-api-"));
  expensesFile = join(tempDir, "expenses.json");
  budgetsFile = join(tempDir, "budgets.json");

  await writeFile(expensesFile, "[]");
  await writeFile(budgetsFile, "[]");

  const app = createExpressApp({ expensesFile, budgetsFile });
  server = app.listen(0);

  await new Promise<void>(resolve => {
    server.once("listening", resolve);
  });

  const address = server.address();
  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

beforeEach(async () => {
  await writeFile(expensesFile, "[]");
  await writeFile(budgetsFile, "[]");
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  }

  if (tempDir) {
    await rm(tempDir, { recursive: true, force: true });
  }
});

async function createExpense(overrides: Record<string, unknown> = {}) {
  return fetch(`${baseUrl}/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: 25.5,
      category: "food",
      note: "Lunch",
      date: "2026-12-10",
      ...overrides,
    }),
  });
}

test("GET /health returns a healthy response", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test("GET /expenses returns an empty list initially", async () => {
  const response = await fetch(`${baseUrl}/expenses`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
});

test("POST /expenses creates and persists an expense", async () => {
  const response = await createExpense();
  assert.equal(response.status, 201);

  const expense = await response.json() as { id: number; amount: number };
  assert.equal(expense.id, 1);
  assert.equal(expense.amount, 25.5);

  const saved = JSON.parse(await readFile(expensesFile, "utf8"));
  assert.equal(saved.length, 1);
  assert.equal(saved[0].note, "Lunch");
});

test("POST /expenses rejects an invalid expense", async () => {
  const response = await createExpense({ amount: -10 });
  assert.equal(response.status, 400);
});

test("GET /expenses/:id returns an existing expense", async () => {
  await createExpense();

  const response = await fetch(`${baseUrl}/expenses/1`);
  assert.equal(response.status, 200);

  const expense = await response.json() as { id: number };
  assert.equal(expense.id, 1);
});

test("GET /expenses/:id returns 404 for a missing expense", async () => {
  const response = await fetch(`${baseUrl}/expenses/999`);
  assert.equal(response.status, 404);
});

test("PATCH /expenses/:id updates and persists an expense", async () => {
  await createExpense();

  const response = await fetch(`${baseUrl}/expenses/1`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: 40, note: "Updated lunch" }),
  });

  assert.equal(response.status, 200);

  const expense = await response.json() as {
    amount: number;
    note: string;
  };

  assert.equal(expense.amount, 40);
  assert.equal(expense.note, "Updated lunch");

  const saved = JSON.parse(await readFile(expensesFile, "utf8"));
  assert.equal(saved[0].amount, 40);
});

test("PATCH /expenses/:id rejects invalid updates", async () => {
  await createExpense();

  const response = await fetch(`${baseUrl}/expenses/1`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: -5 }),
  });

  assert.equal(response.status, 400);
});

test("DELETE /expenses/:id deletes and persists the change", async () => {
  await createExpense();

  const response = await fetch(`${baseUrl}/expenses/1`, {
    method: "DELETE",
  });

  assert.equal(response.status, 204);

  const saved = JSON.parse(await readFile(expensesFile, "utf8"));
  assert.deepEqual(saved, []);
});

test("GET /expenses filters by category and month", async () => {
  await createExpense();
  await createExpense({
    amount: 100,
    category: "rent",
    date: "2026-11-10",
  });

  const response = await fetch(
    `${baseUrl}/expenses?category=food&month=2026-12`,
  );

  assert.equal(response.status, 200);

  const expenses = await response.json() as Array<{ category: string }>;
  assert.equal(expenses.length, 1);
  assert.equal(expenses[0].category, "food");
});

test("GET /summary returns monthly totals", async () => {
  await createExpense();
  await createExpense({ amount: 10, category: "transport" });

  const response = await fetch(`${baseUrl}/summary?month=2026-12`);
  assert.equal(response.status, 200);

  const summary = await response.json() as {
    total: number;
    byCategory: Record<string, number>;
  };

  assert.equal(summary.total, 35.5);
  assert.equal(summary.byCategory.food, 25.5);
  assert.equal(summary.byCategory.transport, 10);
});

test("GET /budgets returns an empty list initially", async () => {
  const response = await fetch(`${baseUrl}/budgets`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
});

test("PUT /budgets/:category creates and persists a budget", async () => {
  const response = await fetch(`${baseUrl}/budgets/food`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ limit: 200 }),
  });

  assert.equal(response.status, 200);

  const budget = await response.json() as {
    category: string;
    limit: number;
  };

  assert.equal(budget.category, "food");
  assert.equal(budget.limit, 200);

  const saved = JSON.parse(await readFile(budgetsFile, "utf8"));
  assert.equal(saved.length, 1);
  assert.equal(saved[0].limit, 200);
});

test("GET /budgets/:category returns the selected budget", async () => {
  await fetch(`${baseUrl}/budgets/food`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ limit: 200 }),
  });

  const response = await fetch(`${baseUrl}/budgets/food`);
  assert.equal(response.status, 200);

  const budget = await response.json() as { limit: number };
  assert.equal(budget.limit, 200);
});

test("PUT /budgets/:category rejects an invalid limit", async () => {
  const response = await fetch(`${baseUrl}/budgets/food`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ limit: -20 }),
  });

  assert.equal(response.status, 400);
});

test("GET /budgets/status calculates monthly spending", async () => {
  await createExpense();

  await fetch(`${baseUrl}/budgets/food`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ limit: 20 }),
  });

  const response = await fetch(
    `${baseUrl}/budgets/status?month=2026-12`,
  );

  assert.equal(response.status, 200);

  const statuses = await response.json() as Array<{
    category: string;
    spent: number;
    remaining: number;
    overBudget: boolean;
  }>;

  assert.equal(statuses.length, 1);
  assert.equal(statuses[0].category, "food");
  assert.equal(statuses[0].spent, 25.5);
  assert.equal(statuses[0].remaining, -5.5);
  assert.equal(statuses[0].overBudget, true);
});

test("DELETE /budgets/:category deletes and persists the budget", async () => {
  await fetch(`${baseUrl}/budgets/food`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ limit: 200 }),
  });

  const response = await fetch(`${baseUrl}/budgets/food`, {
    method: "DELETE",
  });

  assert.equal(response.status, 204);

  const saved = JSON.parse(await readFile(budgetsFile, "utf8"));
  assert.deepEqual(saved, []);
});

test("OPTIONS /expenses supports CORS preflight requests", async () => {
  const response = await fetch(`${baseUrl}/expenses`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5173",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    "http://localhost:5173",
  );
});