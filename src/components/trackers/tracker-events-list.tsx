"use client"

import { AddEventDialog } from "@/components/trackers/add-event-dialog"
import { Checkbox } from "@/components/ui/checkbox"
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
import { formatTrackerDate, type TrackerCategory } from "@/lib/tracker-data"
import { useTrackerStore } from "@/stores/tracker-store"
import { cn } from "@/lib/utils"

type TrackerEventsListProps = {
  title: string
  category: TrackerCategory
  className?: string
}

export function TrackerEventsList({
  title,
  category,
  className,
}: TrackerEventsListProps) {
  const events = useTrackerStore((state) => state.trackers[category])
  const addEvent = useTrackerStore((state) => state.addEvent)
  const toggleEventCompletion = useTrackerStore(
    (state) => state.toggleEventCompletion,
  )

  function handleAddEvent(
    event: Parameters<typeof addEvent>[1],
  ) {
    addEvent(category, event)
  }

  return (
    <Card
      className={cn(
        "flex h-full w-full min-h-[50svh] flex-col md:min-h-0",
        className,
      )}
    >
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        <ScrollArea className="h-full">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12" />
                <TableHead>Event</TableHead>
                <TableHead>Target Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <Checkbox
                      aria-label={`Mark ${event.name} complete`}
                      checked={event.completed}
                      onCheckedChange={(checked) =>
                        toggleEventCompletion(
                          category,
                          event.id,
                          checked === true,
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>{event.name}</TableCell>
                  <TableCell>{formatTrackerDate(event.targetDate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <AddEventDialog onAdd={handleAddEvent} />
      </CardFooter>
    </Card>
  )
}
