import { createServer } from "node:http";
import type { Server, IncomingMessage, ServerResponse } from "node:http";
import type { AppOptions } from "./types.ts";

import { addExpense, summarize, filterByMonth, isCategory } from "./logic.ts";
import { findExpense, updateExpense, filterExpenses } from "./expenses.ts";
import { loadExpenses, saveExpenses, dataFile } from "./store.ts";
import { validateDraft, validatePatch, isMonth, today, MESSAGES } from "./validate.ts";
import { addCors, sendJson, readBody } from "./http.ts";

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
  file: string
): Promise<void> {
  addCors(res);

  const method = req.method ?? "GET";

  if (method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? "/", "http://localhost");
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts.length === 1 && parts[0] === "health") {
    if (method !== "GET") {
      sendJson(res, 405, { error: "Method not allowed" });
      return;
    }

    sendJson(res, 200, { ok: true });
    return;
  }

  if (parts.length === 1 && parts[0] === "summary") {
    if (method !== "GET") {
      sendJson(res, 405, { error: "Method not allowed" });
      return;
    }

    const month = url.searchParams.get("month");

    if (month !== null && !isMonth(month)) {
      sendJson(res, 400, { error: MESSAGES.month });
      return;
    }

    const expenses = await loadExpenses(file);
    const selected = month ? filterByMonth(expenses, month) : expenses;

    sendJson(res, 200, summarize(selected));
    return;
  }

  if (parts.length === 1 && parts[0] === "expenses") {
    if (!["GET", "POST"].includes(method)) {
      sendJson(res, 405, { error: "Method not allowed" });
      return;
    }

    const expenses = await loadExpenses(file);

    if (method === "GET") {
      const category = url.searchParams.get("category");
      const month = url.searchParams.get("month");

      if (category !== null && !isCategory(category)) {
        sendJson(res, 400, { error: MESSAGES.category });
        return;
      }

      if (month !== null && !isMonth(month)) {
        sendJson(res, 400, { error: MESSAGES.month });
        return;
      }

      const result = filterExpenses(expenses, {
        category: category === null ? undefined : category,
        month: month === null ? undefined : month
      });

      sendJson(res, 200, result);
      return;
    }

    const body = await readBody(req);
    const result = validateDraft(body, today());

    if (!result.ok) {
      sendJson(res, 400, { error: result.error });
      return;
    }

    const updated = addExpense(expenses, result.value);
    await saveExpenses(updated, file);

    sendJson(res, 201, updated[updated.length - 1]);
    return;
  }

  if (parts.length === 2 && parts[0] === "expenses") {
    if (!["GET", "PATCH", "DELETE"].includes(method)) {
      sendJson(res, 405, { error: "Method not allowed" });
      return;
    }

    const idText = parts[1];
    const expenses = await loadExpenses(file);
    const expense = findExpense(expenses, idText);

    if (!expense) {
      sendJson(res, 404, { error: "Expense not found" });
      return;
    }

    if (method === "GET") {
      sendJson(res, 200, expense);
      return;
    }

    if (method === "DELETE") {
      const updated = expenses.filter(item => item.id !== expense.id);
      await saveExpenses(updated, file);

      res.writeHead(204);
      res.end();
      return;
    }

    const body = await readBody(req);
    const result = validatePatch(body);

    if (!result.ok) {
      sendJson(res, 400, { error: result.error });
      return;
    }

    const updated = updateExpense(expenses, expense.id, result.value);
    await saveExpenses(updated, file);

    const changed = findExpense(updated, idText);
    sendJson(res, 200, changed);
    return;
  }

  sendJson(res, 404, { error: "Route not found" });
}

export function createHttpApp(options: AppOptions = {}): Server {
  const file = options.expensesFile ?? dataFile();

  return createServer(async (req, res) => {
    try {
      await handle(req, res, file);
    } catch (error) {
      if (error instanceof Error && error.message === "Body must be valid JSON") {
        sendJson(res, 400, { error: "Body must be valid JSON" });
      } else {
        console.error(error);
        if (!res.headersSent) {
          sendJson(res, 500, { error: "Something went wrong" });
        } else {
          res.end();
        }
      }
    }
  });
}
