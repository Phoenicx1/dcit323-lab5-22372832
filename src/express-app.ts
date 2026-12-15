
import express from "express";
import cors from "cors";
import type { Express } from "express";
import type { AppOptions } from "./types.ts";
import { expensesRouter } from "./routes/expenses.ts";
import {
  logRequests,
  methodNotAllowed,
  notFound,
  handleErrors,
} from "./middleware.ts";
import { loadExpenses, dataFile, budgetsFile } from "./store.ts";
import { summarize, filterByMonth } from "./logic.ts";
import { isMonth, MESSAGES } from "./validate.ts";
import { budgetsRouter } from "./routes/budgets.ts";
import { ALLOWED_ORIGIN } from "./http.ts";

export function createExpressApp(options: AppOptions = {}): Express {
  const app = express();
  const file = options.expensesFile ?? dataFile();

  app.use(cors({ origin: ALLOWED_ORIGIN }));
  app.use(logRequests);
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.all("/health", methodNotAllowed);

  app.use("/expenses", expensesRouter(file));
  app.use(
    "/budgets",
    budgetsRouter(file, options.budgetsFile ?? budgetsFile()),
  );

  app.get("/summary", async (req, res, next) => {
    try {
      const month = req.query.month;

      if (month !== undefined && (typeof month !== "string" || !isMonth(month))) {
        res.status(400).json({ error: MESSAGES.month });
        return;
      }

      let expenses = await loadExpenses(file);

      if (typeof month === "string") {
        expenses = filterByMonth(expenses, month);
      }

      res.json(summarize(expenses));
    } catch (error) {
      next(error);
    }
  });
  app.all("/summary", methodNotAllowed);

  app.use(notFound);
  app.use(handleErrors);

  return app;
}
