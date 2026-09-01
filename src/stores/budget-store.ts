/**
 * DynamoDB shape — one item per transaction:
 *
 * {
 *   PK: "BUDGET",
 *   SK: "txn-a1b2c3d4",          // transaction id
 *   id: "txn-a1b2c3d4",
 *   date: "YYYY-MM-DD",
 *   description: string,
 *   category: string,
 *   amount: number,              // expenses negative; allocations positive
 *   type: "allocation" | "expense" | "adjustment"
 * }
 *
 * Client store groups all BUDGET items into `transactions[]`.
 * Budget totals are derived (not stored) via useBudget():
 * { total, spent, remaining }
 */
import { create } from "zustand"

import { type BudgetTransaction } from "@/lib/budget-data"

function sortTransactions(transactions: BudgetTransaction[]) {
  return [...transactions].sort((left, right) =>
    right.date.localeCompare(left.date),
  )
}

type BudgetStore = {
  transactions: BudgetTransaction[]
  hydrated: boolean
  setTransactions: (transactions: BudgetTransaction[]) => void
  addTransaction: (transaction: BudgetTransaction) => void
  updateTransaction: (transaction: BudgetTransaction) => void
  removeTransaction: (transactionId: string) => void
}

export const useBudgetStore = create<BudgetStore>((set) => ({
  transactions: [],
  hydrated: false,
  setTransactions: (transactions) =>
    set({
      transactions: sortTransactions(transactions),
      hydrated: true,
    }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: sortTransactions([transaction, ...state.transactions]),
    })),
  updateTransaction: (transaction) =>
    set((state) => ({
      transactions: sortTransactions(
        state.transactions.map((item) =>
          item.id === transaction.id ? transaction : item,
        ),
      ),
    })),
  removeTransaction: (transactionId) =>
    set((state) => ({
      transactions: state.transactions.filter(
        (transaction) => transaction.id !== transactionId,
      ),
    })),
}))
