"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useBudget } from "@/hooks/use-budget"
import { formatCurrency } from "@/lib/budget-data"
import { cn } from "@/lib/utils"

type CurrentBudgetCardProps = {
  className?: string
}

export function CurrentBudgetCard({ className }: CurrentBudgetCardProps) {
  const { budget, isLoading, error } = useBudget()

  return (
    <Card className={cn("flex min-h-0 flex-[1] flex-col", className)}>
      <CardHeader>
        <CardTitle>Remaining Balance</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-6">
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <p className="font-heading text-4xl font-semibold tracking-tight">
            {isLoading ? "…" : formatCurrency(budget.remaining)}
          </p>
        )}
        <Separator />

        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="font-medium tabular-nums">
              {isLoading ? "…" : formatCurrency(budget.total)}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Spent</p>
            <p className="font-medium tabular-nums">
              {isLoading ? "…" : formatCurrency(budget.spent)}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Remaining</p>
            <p className="font-medium tabular-nums">
              {isLoading ? "…" : formatCurrency(budget.remaining)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
