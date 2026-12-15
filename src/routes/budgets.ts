import { Router } from "express";
import { loadBudgets, saveBudgets, loadExpenses } from "../store.ts";
import { isCategory } from "../logic.ts";
import { validateLimit, MESSAGES } from "../validate.ts";
import type { Budget } from "../types.ts";

export function budgetsRouter(expensesFile: string, budgetsFile: string): Router {
  const router = Router();

  router.get("/", async (_req, res, next) => {
    try {
      res.json(await loadBudgets(budgetsFile));
    } catch (error) {
      next(error);
    }
  });

  router.put("/:category", async (req, res, next) => {
    try {
      const category = req.params.category;

      if (!isCategory(category)) {
        res.status(400).json({ error: MESSAGES.category });
        return;
      }

      const result = validateLimit(req.body);

      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }

      const budgets = await loadBudgets(budgetsFile);
      const updated: Budget[] = [
        ...budgets.filter(item => item.category !== category),
        { category, limit: result.value },
      ];

      await saveBudgets(updated, budgetsFile);

      res.json(updated.find(item => item.category === category));
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:category", async (req, res, next) => {
    try {
      const category = req.params.category;

      if (!isCategory(category)) {
        res.status(400).json({ error: MESSAGES.category });
        return;
      }

      const budgets = await loadBudgets(budgetsFile);
      const updated = budgets.filter(item => item.category !== category);

      if (updated.length === budgets.length) {
        res.status(404).json({ error: "Budget not found" });
        return;
      }

      await saveBudgets(updated, budgetsFile);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  router.get("/status", async (_req, res, next) => {
    try {
      const budgets = await loadBudgets(budgetsFile);
      const expenses = await loadExpenses(expensesFile);

      const status = budgets.map(budget => {
        const spent = expenses
          .filter(expense => expense.category === budget.category)
          .reduce((total, expense) => total + expense.amount, 0);

        const roundedSpent = Math.round(spent * 100) / 100;

        return {
          category: budget.category,
          limit: budget.limit,
          spent: roundedSpent,
          remaining: Math.round((budget.limit - roundedSpent) * 100) / 100,
          overBudget: roundedSpent > budget.limit,
        };
      });

      res.json(status);
    } catch (error) {
      next(error);
    }
  });

  router.all("/", (_req, res) => {
    res.status(405).json({ error: "Method not allowed" });
  });

  router.all("/:category", (_req, res) => {
    res.status(405).json({ error: "Method not allowed" });
  });

  return router;
}
