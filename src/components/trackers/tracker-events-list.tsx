"use client"

import { useState } from "react"
import { PencilIcon, TrashIcon } from "lucide-react"

import { AddEventDialog, EditEventDialog } from "@/components/trackers/add-event-dialog"
import { Checkbox } from "@/components/ui/checkbox"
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
import { useTrackers } from "@/hooks/use-trackers"
import {
  formatTrackerDate,
  sortTrackerEvents,
  type TrackerCategory,
  type TrackerEvent,
} from "@/lib/tracker-data"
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
  const {
    trackers,
    isLoading,
    error,
    addEvent,
    updateEvent,
    deleteEvent,
    toggleEventCompletion,
  } = useTrackers()
  const [editingEvent, setEditingEvent] = useState<TrackerEvent | null>(null)
  const events = sortTrackerEvents(trackers[category])

  async function handleAddEvent(event: Parameters<typeof addEvent>[1]) {
    await addEvent(category, event)
  }

  async function handleUpdateEvent(event: Parameters<typeof updateEvent>[1]) {
    await updateEvent(category, event)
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
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : isLoading ? (
          <p className="text-sm text-muted-foreground">Loading events…</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-muted-foreground">No events yet.</p>
        ) : (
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
                  <ContextMenu key={event.id}>
                    <ContextMenuTrigger
                      render={<TableRow className="cursor-context-menu" />}
                    >
                      <TableCell>
                        <Checkbox
                          aria-label={`Mark ${event.name} complete`}
                          checked={event.completed}
                          onCheckedChange={(checked) => {
                            void toggleEventCompletion(
                              category,
                              event.id,
                              checked === true,
                            )
                          }}
                        />
                      </TableCell>
                      <TableCell>{event.name}</TableCell>
                      <TableCell>
                        {formatTrackerDate(event.targetDate)}
                      </TableCell>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem
                        onClick={() => {
                          setEditingEvent(event)
                        }}
                      >
                        <PencilIcon />
                        Edit
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem
                        variant="destructive"
                        onClick={() => {
                          void deleteEvent(category, event.id)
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
        <AddEventDialog onAdd={handleAddEvent} />
      </CardFooter>
      <EditEventDialog
        event={editingEvent}
        onClose={() => setEditingEvent(null)}
        onUpdate={handleUpdateEvent}
      />
    </Card>
  )
}
