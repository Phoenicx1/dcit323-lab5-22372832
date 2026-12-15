
import { Router } from "express";
import { addExpense, isCategory } from "../logic.ts";
import {
  findExpense,
  updateExpense,
  filterExpenses,
} from "../expenses.ts";
import {
  loadExpenses,
  saveExpenses,
} from "../store.ts";
import {
  validateDraft,
  validatePatch,
  isMonth,
  today,
  MESSAGES,
} from "../validate.ts";
import { methodNotAllowed } from "../middleware.ts";

export function expensesRouter(file: string): Router {
  const router = Router();

  router.route("/")
    .get(async (req, res, next) => {
      try {
        let expenses = await loadExpenses(file);

        const category = req.query.category;
        const month = req.query.month;

        if (category !== undefined &&
            (typeof category !== "string" || !isCategory(category))) {
          res.status(400).json({ error: MESSAGES.category });
          return;
        }

        if (month !== undefined &&
            (typeof month !== "string" || !isMonth(month))) {
          res.status(400).json({ error: MESSAGES.month });
          return;
        }

        expenses = filterExpenses(expenses, {
          category: typeof category === "string" ? category : undefined,
          month: typeof month === "string" ? month : undefined,
        });

        res.json(expenses);
      } catch (error) {
        next(error);
      }
    })
    .post(async (req, res, next) => {
      try {
        const result = validateDraft(req.body, today());

        if (!result.ok) {
          res.status(400).json({ error: result.error });
          return;
        }

        const expenses = await loadExpenses(file);
        const updated = addExpense(expenses, result.value);

        await saveExpenses(updated, file);
        res.status(201).json(updated[updated.length - 1]);
      } catch (error) {
        next(error);
      }
    })
    .all(methodNotAllowed);

  router.route("/:id")
    .get(async (req, res, next) => {
      try {
        const expenses = await loadExpenses(file);
        const expense = findExpense(expenses, req.params.id);

        if (!expense) {
          res.status(404).json({ error: "Expense not found" });
          return;
        }

        res.json(expense);
      } catch (error) {
        next(error);
      }
    })
    .patch(async (req, res, next) => {
      try {
        const expenses = await loadExpenses(file);
        const expense = findExpense(expenses, req.params.id);

        if (!expense) {
          res.status(404).json({ error: "Expense not found" });
          return;
        }

        const result = validatePatch(req.body);

        if (!result.ok) {
          res.status(400).json({ error: result.error });
          return;
        }

        const updated = updateExpense(expenses, expense.id, result.value);
        await saveExpenses(updated, file);

        res.json(updated.find(item => item.id === expense.id));
      } catch (error) {
        next(error);
      }
    })
    .delete(async (req, res, next) => {
      try {
        const expenses = await loadExpenses(file);
        const expense = findExpense(expenses, req.params.id);

        if (!expense) {
          res.status(404).json({ error: "Expense not found" });
          return;
        }

        const updated = expenses.filter(item => item.id !== expense.id);
        await saveExpenses(updated, file);

        res.status(204).end();
      } catch (error) {
        next(error);
      }
    })
    .all(methodNotAllowed);

  return router;
}
