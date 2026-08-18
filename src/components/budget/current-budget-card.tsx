"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { formatCurrency } from "@/lib/budget-data"
import { useBudgetStore } from "@/stores/budget-store"
import { cn } from "@/lib/utils"

type CurrentBudgetCardProps = {
  className?: string
}

export function CurrentBudgetCard({ className }: CurrentBudgetCardProps) {
  const budget = useBudgetStore((state) => state.budget)

  return (
    <Card className={cn("flex min-h-0 flex-[1] flex-col", className)}>
      <CardHeader>
        <CardTitle>Remaining Balance</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-6">
        <p className="font-heading text-4xl font-semibold tracking-tight">
          {formatCurrency(budget.remaining)}
        </p>
        <Separator />

        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="font-medium tabular-nums">
              {formatCurrency(budget.total)}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Spent</p>
            <p className="font-medium tabular-nums">
              {formatCurrency(budget.spent)}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">Remaining</p>
            <p className="font-medium tabular-nums">
              {formatCurrency(budget.remaining)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
