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
import {
  formatTrackerDate,
  getRecentTrackerEvents,
  type TrackerCategory,
} from "@/lib/tracker-data"
import { useTrackerStore } from "@/stores/tracker-store"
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
  const events = useTrackerStore((state) => state.trackers[category])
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
        </CardContent>
      </Card>
    </Link>
  )
}
