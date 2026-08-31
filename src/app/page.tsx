import { BudgetSummaryLink } from "@/components/budget/budget-summary-link"
import { ServiceSummaryLink } from "@/components/services/service-summary-link"
import { TrackerSummaryLink } from "@/components/trackers/tracker-summary-link"
import { homeTrackerSummaries } from "@/lib/tracker-data"

export default function HomePage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 md:grid-cols-2">
        <BudgetSummaryLink className="min-h-[50svh] md:min-h-0" />

        <div className="grid min-h-[50svh] grid-cols-2 gap-4 md:min-h-0">
          {homeTrackerSummaries.map((summary) => (
            <TrackerSummaryLink
              key={summary.title}
              title={summary.title}
              category={summary.category}
              className="min-w-0"
            />
          ))}
          <ServiceSummaryLink className="min-w-0" />
        </div>
      </div>
    </div>
  )
}
