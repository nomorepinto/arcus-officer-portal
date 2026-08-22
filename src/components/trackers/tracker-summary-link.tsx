"use client"

import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useTrackers } from "@/hooks/use-trackers"
import {
  formatTrackerDate,
  getRecentTrackerEvents,
  type TrackerCategory,
} from "@/lib/tracker-data"
import { cn } from "@/lib/utils"

type TrackerSummaryLinkProps = {
  title: string
  category: TrackerCategory
  href?: string
  className?: string
}

export function TrackerSummaryLink({
  title,
  category,
  href = "/trackers",
  className,
}: TrackerSummaryLinkProps) {
  const { trackers, isLoading, error } = useTrackers()
  const events = trackers[category]
  const recentEvents = getRecentTrackerEvents(events, 3)

  return (
    <Link
      href={href}
      className={cn(
        "block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <Card className="flex h-full flex-col transition-colors hover:bg-muted/30">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardAction>
            <ChevronRightIcon className="text-muted-foreground" />
          </CardAction>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : recentEvents.length === 0 ? (
            <p className="text-sm text-muted-foreground">No events yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentEvents.map((event) => (
                <li key={event.id} className="flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-medium">{event.name}</p>
                    <Badge variant={event.completed ? "outline" : "secondary"}>
                      {event.completed ? "Completed" : "Open"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatTrackerDate(event.targetDate)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
