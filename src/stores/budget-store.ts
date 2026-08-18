import { create } from "zustand"

import {
  budgetTransactions,
  currentBudget,
  type BudgetTransaction,
  type CurrentBudget,
} from "@/lib/budget-data"

function sortTransactions(transactions: BudgetTransaction[]) {
  return [...transactions].sort((left, right) =>
    right.date.localeCompare(left.date),
  )
}

function applyTransactionToBudget(
  budget: CurrentBudget,
  transaction: BudgetTransaction,
): CurrentBudget {
  const next: CurrentBudget = {
    ...budget,
    remaining: budget.remaining + transaction.amount,
  }

  if (transaction.type === "expense") {
    next.spent = budget.spent + Math.abs(transaction.amount)
  } else if (transaction.type === "allocation") {
    next.total = budget.total + transaction.amount
  }

  return next
}

type BudgetStore = {
  budget: CurrentBudget
  transactions: BudgetTransaction[]
  addTransaction: (transaction: BudgetTransaction) => void
}

export const useBudgetStore = create<BudgetStore>((set) => ({
  budget: currentBudget,
  transactions: sortTransactions(budgetTransactions),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: sortTransactions([transaction, ...state.transactions]),
      budget: applyTransactionToBudget(state.budget, transaction),
    })),
}))
