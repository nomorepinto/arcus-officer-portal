"use client"

import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useBudget } from "@/hooks/use-budget"
import {
  formatBudgetDate,
  formatCurrency,
  getRecentTransactions,
} from "@/lib/budget-data"
import { cn } from "@/lib/utils"

type BudgetSummaryLinkProps = {
  className?: string
}

const transactionTypeLabels = {
  allocation: "Allocation",
  expense: "Expense",
  adjustment: "Adjustment",
} as const

const transactionTypeVariants = {
  allocation: "default",
  expense: "destructive",
  adjustment: "outline",
} as const

export function BudgetSummaryLink({ className }: BudgetSummaryLinkProps) {
  const { budget, transactions, isLoading, error } = useBudget()
  const recentTransactions = getRecentTransactions(transactions)

  return (
    <Link
      href="/budget"
      className={cn(
        "block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <Card className="flex h-full flex-col transition-colors hover:bg-muted/30">
        <CardHeader>
          <CardTitle>Budget</CardTitle>
          <CardDescription>
            Remaining balance and recent activity
          </CardDescription>
          <CardAction>
            <ChevronRightIcon className="text-muted-foreground" />
          </CardAction>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Remaining balance</p>
            <p className="font-heading text-3xl font-semibold tracking-tight">
              {error
                ? "—"
                : isLoading
                  ? "…"
                  : formatCurrency(budget.remaining)}
            </p>
          </div>

          <Separator />

          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <p className="text-sm font-medium">Last 3 transactions</p>
            {error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : isLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : recentTransactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet.</p>
            ) : (
              <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
                {recentTransactions.map((transaction) => (
                  <li
                    key={transaction.id}
                    className="flex items-start justify-between gap-4"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <p className="truncate font-medium">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatBudgetDate(transaction.date)} ·{" "}
                        {transaction.category}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge variant={transactionTypeVariants[transaction.type]}>
                        {transactionTypeLabels[transaction.type]}
                      </Badge>
                      <p className="text-sm tabular-nums">
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
