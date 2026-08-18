import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  type CurrentBudget,
  formatCurrency,
} from "@/lib/budget-data"
import { cn } from "@/lib/utils"

type CurrentBudgetCardProps = {
  budget: CurrentBudget
  className?: string
}

export function CurrentBudgetCard({ budget, className }: CurrentBudgetCardProps) {
  const spentPercent = Math.round((budget.spent / budget.total) * 100)

  return (
    <Card className={cn("flex min-h-0 flex-[1] flex-col", className)}>
      <CardContent className="flex flex-1 flex-col justify-between gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Remaining balance</p>
          <p className="font-heading text-4xl font-semibold tracking-tight">
            {formatCurrency(budget.remaining)}
          </p>
        </div>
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
