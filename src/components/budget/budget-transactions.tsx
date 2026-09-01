"use client"

import { useState } from "react"
import { PencilIcon, TrashIcon } from "lucide-react"

import { AddTransactionDialog, EditTransactionDialog } from "@/components/budget/add-transaction-dialog"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useBudget } from "@/hooks/use-budget"
import {
  formatBudgetDate,
  formatCurrency,
  type BudgetTransaction,
} from "@/lib/budget-data"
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
  const {
    transactions,
    isLoading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useBudget()
  const [editingTransaction, setEditingTransaction] =
    useState<BudgetTransaction | null>(null)

  return (
    <Card className={cn("flex min-h-0 flex-[1] flex-col", className)}>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : isLoading ? (
          <p className="text-sm text-muted-foreground">Loading transactions…</p>
        ) : transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No transactions yet.</p>
        ) : (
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
                  <ContextMenu key={transaction.id}>
                    <ContextMenuTrigger
                      render={<TableRow className="cursor-context-menu" />}
                    >
                      <TableCell>
                        {formatBudgetDate(transaction.date)}
                      </TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell>{transaction.category}</TableCell>
                      <TableCell>
                        <Badge
                          variant={transactionTypeVariants[transaction.type]}
                        >
                          {transactionTypeLabels[transaction.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(transaction.amount)}
                      </TableCell>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem
                        onClick={() => {
                          setEditingTransaction(transaction)
                        }}
                      >
                        <PencilIcon />
                        Edit
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem
                        variant="destructive"
                        onClick={() => {
                          void deleteTransaction(transaction.id)
                        }}
                      >
                        <TrashIcon />
                        Delete
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenu>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}
      </CardContent>
      <CardFooter>
        <AddTransactionDialog onAdd={addTransaction} />
      </CardFooter>
      <EditTransactionDialog
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onUpdate={updateTransaction}
      />
    </Card>
  )
}
