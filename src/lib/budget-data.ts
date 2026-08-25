import { formatDisplayDate } from "@/lib/dates"

export type BudgetTransactionType = "allocation" | "expense" | "adjustment"

export type BudgetTransaction = {
  id: string
  date: string
  description: string
  category: string
  amount: number
  type: BudgetTransactionType
}

export const transactionTypeOptions = [
  { value: "allocation", label: "Allocation" },
  { value: "expense", label: "Expense" },
  { value: "adjustment", label: "Adjustment" },
] as const

export function createTransactionId() {
  return `txn-${crypto.randomUUID().slice(0, 8)}`
}

export function normalizeTransactionAmount(
  amount: number,
  type: BudgetTransactionType,
) {
  if (type === "expense") {
    return -Math.abs(amount)
  }

  if (type === "allocation") {
    return Math.abs(amount)
  }

  return amount
}

export type CurrentBudget = {
  total: number
  spent: number
  remaining: number
}

export function calculateBudgetFromTransactions(
  transactions: BudgetTransaction[],
): CurrentBudget {
  let total = 0
  let spent = 0
  let remaining = 0

  for (const transaction of transactions) {
    remaining += transaction.amount

    if (transaction.type === "expense") {
      spent += Math.abs(transaction.amount)
    } else if (transaction.type === "allocation") {
      total += transaction.amount
    }
  }

  return { total, spent, remaining }
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatBudgetDate(date: string) {
  return formatDisplayDate(date)
}

export function getRecentTransactions(
  transactions: BudgetTransaction[],
  limit = 3,
) {
  return [...transactions]
    .sort((left, right) => right.date.localeCompare(left.date))
    .slice(0, limit)
}
