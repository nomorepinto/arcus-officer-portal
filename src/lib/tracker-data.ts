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
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`))
}

export function createTrackerEventId() {
  return `evt-${crypto.randomUUID().slice(0, 8)}`
}

export function getTrackerSummary(events: TrackerEvent[]): TrackerSummary {
  const completed = events.filter((event) => event.completed).length
  const pending = events.length - completed
  const nextEvent =
    [...events]
      .filter((event) => !event.completed)
      .sort((left, right) => left.targetDate.localeCompare(right.targetDate))[0] ??
    null

  return {
    total: events.length,
    completed,
    pending,
    nextEvent,
  }
}

export function getRecentTrackerEvents(events: TrackerEvent[], limit = 3) {
  return [...events]
    .sort((left, right) => right.targetDate.localeCompare(left.targetDate))
    .slice(0, limit)
}
