
import { Router } from "express";
import {
  loadBudgets,
  saveBudgets,
  loadExpenses,
} from "../store.ts";
import {
  upsertBudget,
  removeBudget,
  budgetStatus,
} from "../budgets.ts";
import {
  parseCategory,
  validateLimit,
  isMonth,
  today,
  MESSAGES,
} from "../validate.ts";
import { methodNotAllowed } from "../middleware.ts";

export function budgetsRouter(
  expensesFile: string,
  budgetsFile: string,
): Router {
  const router = Router();

  // GET /budgets
  router.route("/")
    .get(async (_req, res, next) => {
      try {
        res.json(await loadBudgets(budgetsFile));
      } catch (error) {
        next(error);
      }
    })
    .all(methodNotAllowed);

  // GET /budgets/status?month=2026-12
  // Register before /:category.
  router.route("/status")
    .get(async (req, res, next) => {
      try {
        const month = req.query.month;

        if (
          month !== undefined &&
          (typeof month !== "string" || !isMonth(month))
        ) {
          res.status(400).json({ error: MESSAGES.month });
          return;
        }

        const selectedMonth =
          typeof month === "string" ? month : today().slice(0, 7);

        const budgets = await loadBudgets(budgetsFile);
        const expenses = await loadExpenses(expensesFile);

        res.json(budgetStatus(expenses, budgets, selectedMonth));
      } catch (error) {
        next(error);
      }
    })
    .all(methodNotAllowed);

  // GET, PUT and DELETE /budgets/:category
  router.route("/:category")
    .get(async (req, res, next) => {
      try {
        const result = parseCategory(req.params.category);

        if (!result.ok) {
          res.status(400).json({ error: result.error });
          return;
        }

        const budgets = await loadBudgets(budgetsFile);
        const budget = budgets.find(
          item => item.category === result.value,
        );

        if (!budget) {
          res.status(404).json({ error: "Budget not found" });
          return;
        }

        res.json(budget);
      } catch (error) {
        next(error);
      }
    })
    .put(async (req, res, next) => {
      try {
        const categoryResult = parseCategory(req.params.category);

        if (!categoryResult.ok) {
          res.status(400).json({ error: categoryResult.error });
          return;
        }

        const limitResult = validateLimit(req.body);

        if (!limitResult.ok) {
          res.status(400).json({ error: limitResult.error });
          return;
        }

        const budgets = await loadBudgets(budgetsFile);
        const updated = upsertBudget(budgets, {
          category: categoryResult.value,
          limit: limitResult.value,
        });

        await saveBudgets(updated, budgetsFile);

        res.json(
          updated.find(item => item.category === categoryResult.value),
        );
      } catch (error) {
        next(error);
      }
    })
    .delete(async (req, res, next) => {
      try {
        const categoryResult = parseCategory(req.params.category);

        if (!categoryResult.ok) {
          res.status(400).json({ error: categoryResult.error });
          return;
        }

        const budgets = await loadBudgets(budgetsFile);
        const updated = removeBudget(budgets, categoryResult.value);

        if (updated.length === budgets.length) {
          res.status(404).json({ error: "Budget not found" });
          return;
        }

        await saveBudgets(updated, budgetsFile);
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    })
    .all(methodNotAllowed);

  return router;
}
