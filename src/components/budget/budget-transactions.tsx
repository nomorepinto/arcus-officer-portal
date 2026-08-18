"use client"

import { AddTransactionDialog } from "@/components/budget/add-transaction-dialog"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatBudgetDate, formatCurrency } from "@/lib/budget-data"
import { useBudgetStore } from "@/stores/budget-store"
import { cn } from "@/lib/utils"

type BudgetTransactionsProps = {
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

export function BudgetTransactions({ className }: BudgetTransactionsProps) {
  const transactions = useBudgetStore((state) => state.transactions)
  const addTransaction = useBudgetStore((state) => state.addTransaction)

  return (
    <Card className={cn("flex min-h-0 flex-[1] flex-col", className)}>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        <ScrollArea className="h-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{formatBudgetDate(transaction.date)}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell>
                    <Badge variant={transactionTypeVariants[transaction.type]}>
                      {transactionTypeLabels[transaction.type]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(transaction.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <AddTransactionDialog onAdd={addTransaction} />
      </CardFooter>
    </Card>
  )
}
