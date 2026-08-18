export type TrackerCategory = "events" | "posts" | "projects" | "milestones"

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

export const eventsTrackerEvents: TrackerEvent[] = [
  {
    id: "evt-001",
    name: "Quarterly budget review",
    targetDate: "2026-09-01",
    completed: false,
  },
  {
    id: "evt-002",
    name: "Officer training certification",
    targetDate: "2026-08-25",
    completed: true,
  },
  {
    id: "evt-003",
    name: "Fleet maintenance audit",
    targetDate: "2026-08-30",
    completed: false,
  },
]

export const postsTrackerEvents: TrackerEvent[] = [
  {
    id: "pst-001",
    name: "August community update",
    targetDate: "2026-08-28",
    completed: false,
  },
  {
    id: "pst-002",
    name: "Safety bulletin draft",
    targetDate: "2026-08-24",
    completed: true,
  },
  {
    id: "pst-003",
    name: "Recruitment post review",
    targetDate: "2026-09-02",
    completed: false,
  },
]

export const projectsTrackerEvents: TrackerEvent[] = [
  {
    id: "prj-001",
    name: "Portal dashboard rollout",
    targetDate: "2026-09-10",
    completed: false,
  },
  {
    id: "prj-002",
    name: "Equipment tracking pilot",
    targetDate: "2026-08-26",
    completed: false,
  },
  {
    id: "prj-003",
    name: "Training materials refresh",
    targetDate: "2026-08-20",
    completed: true,
  },
]

export const milestonesTrackerEvents: TrackerEvent[] = [
  {
    id: "mls-001",
    name: "Q3 compliance checkpoint",
    targetDate: "2026-09-15",
    completed: false,
  },
  {
    id: "mls-002",
    name: "Annual review kickoff",
    targetDate: "2026-09-01",
    completed: false,
  },
]

/** @deprecated Use category-specific tracker event arrays instead. */
export const trackerEvents = eventsTrackerEvents

export const trackerSummaries = [
  { title: "Events", category: "events" as const },
  { title: "Posts", category: "posts" as const },
  { title: "Projects", category: "projects" as const },
  { title: "Milestones", category: "milestones" as const },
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
