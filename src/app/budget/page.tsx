import { BudgetTransactions } from "@/components/budget/budget-transactions"
import { CurrentBudgetCard } from "@/components/budget/current-budget-card"
import {
  budgetTransactions,
  currentBudget,
} from "@/lib/budget-data"

export default function BudgetPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <CurrentBudgetCard budget={currentBudget} />
      <BudgetTransactions transactions={budgetTransactions} />
    </div>
  )
}
