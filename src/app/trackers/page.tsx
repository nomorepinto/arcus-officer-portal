import { TrackerEventsList } from "@/components/trackers/tracker-events-list"
import { trackerSummaries } from "@/lib/tracker-data"

export default function TrackersPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 md:grid-cols-2 md:grid-rows-2">
        {trackerSummaries.map((summary) => (
          <TrackerEventsList
            key={summary.title}
            title={summary.title}
            category={summary.category}
            className="min-h-[50svh] md:min-h-0"
          />
        ))}
      </div>
    </div>
  )
}
