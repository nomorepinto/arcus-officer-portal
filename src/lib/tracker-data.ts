import { formatDisplayDate } from "@/lib/dates"

export type TrackerCategory = "events" | "posts" | "projects"

export type TrackerEvent = {
  id: string
  name: string
  targetDate: string
  completed: boolean
}

export type TrackerSummary = {
  total: number
  completed: number
  pending: number
  nextEvent: TrackerEvent | null
}

export const trackerSummaries = [
  { title: "Events", category: "events" as const },
  { title: "Posts", category: "posts" as const },
  { title: "Projects", category: "projects" as const },
] as const

export const homeTrackerSummaries = [
  { title: "Events", category: "events" as const },
  { title: "Posts", category: "posts" as const },
  { title: "Projects", category: "projects" as const },
] as const

export function formatTrackerDate(date: string) {
  return formatDisplayDate(date)
}

export function createTrackerEventId() {
  return `evt-${crypto.randomUUID().slice(0, 8)}`
}

export function sortTrackerEvents(events: TrackerEvent[]) {
  return [...events].sort((left, right) =>
    left.targetDate.localeCompare(right.targetDate),
  )
}

export function getTrackerSummary(events: TrackerEvent[]): TrackerSummary {
  const completed = events.filter((event) => event.completed).length
  const pending = events.length - completed
  const nextEvent =
    sortTrackerEvents(events).find((event) => !event.completed) ?? null

  return {
    total: events.length,
    completed,
    pending,
    nextEvent,
  }
}

export function getRecentTrackerEvents(events: TrackerEvent[], limit = 3) {
  return sortTrackerEvents(events).slice(0, limit)
}
