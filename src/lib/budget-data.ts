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
  period: string
  total: number
  spent: number
  remaining: number
}

export const currentBudget: CurrentBudget = {
  period: "FY 2026 Q1",
  total: 50000,
  spent: 32450,
  remaining: 17550,
}

export const budgetTransactions: BudgetTransaction[] = [
  {
    id: "txn-001",
    date: "2026-08-15",
    description: "Quarterly operating allocation",
    category: "Operations",
    amount: 50000,
    type: "allocation",
  },
  {
    id: "txn-002",
    date: "2026-08-14",
    description: "Field equipment purchase",
    category: "Equipment",
    amount: -4200,
    type: "expense",
  },
  {
    id: "txn-003",
    date: "2026-08-12",
    description: "Travel reimbursement batch",
    category: "Travel",
    amount: -1850,
    type: "expense",
  },
  {
    id: "txn-004",
    date: "2026-08-10",
    description: "Budget reallocation from reserves",
    category: "Operations",
    amount: 2500,
    type: "adjustment",
  },
  {
    id: "txn-005",
    date: "2026-08-08",
    description: "Training program fees",
    category: "Training",
    amount: -3200,
    type: "expense",
  },
  {
    id: "txn-006",
    date: "2026-08-05",
    description: "Software subscription renewal",
    category: "Technology",
    amount: -980,
    type: "expense",
  },
  {
    id: "txn-007",
    date: "2026-08-03",
    description: "Office supplies restock",
    category: "Supplies",
    amount: -640,
    type: "expense",
  },
  {
    id: "txn-008",
    date: "2026-08-01",
    description: "Emergency fund correction",
    category: "Operations",
    amount: -1200,
    type: "adjustment",
  },
  {
    id: "txn-009",
    date: "2026-07-28",
    description: "Community outreach event",
    category: "Events",
    amount: -2100,
    type: "expense",
  },
  {
    id: "txn-010",
    date: "2026-07-25",
    description: "Vehicle maintenance",
    category: "Fleet",
    amount: -1580,
    type: "expense",
  },
]

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatBudgetDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`))
}

export function getRecentTransactions(
  transactions: BudgetTransaction[],
  limit = 3,
) {
  return [...transactions]
    .sort((left, right) => right.date.localeCompare(left.date))
    .slice(0, limit)
}
