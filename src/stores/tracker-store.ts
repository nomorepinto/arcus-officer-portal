/**
 * DynamoDB shape — one item per event:
 *
 * {
 *   PK: "EVENT#evt-a1b2c3d4",   // identifies this event
 *   SK: "posts",                 // "posts" | "projects" | "events" (upcoming)
 *   id: "evt-a1b2c3d4",
 *   name: string,
 *   targetDate: "YYYY-MM-DD",
 *   completed: boolean
 * }
 *
 * Client store groups items by SK into:
 * { trackers: { events: [], posts: [], projects: [] } }
 */
import { create } from "zustand"

import type { TrackerCategory, TrackerEvent } from "@/lib/tracker-data"

function sortEvents(events: TrackerEvent[]) {
  return [...events].sort((left, right) =>
    left.targetDate.localeCompare(right.targetDate),
  )
}

function sortTrackers(
  trackers: Record<TrackerCategory, TrackerEvent[]>,
): Record<TrackerCategory, TrackerEvent[]> {
  return {
    events: sortEvents(trackers.events),
    posts: sortEvents(trackers.posts),
    projects: sortEvents(trackers.projects),
  }
}

type TrackerStore = {
  trackers: Record<TrackerCategory, TrackerEvent[]>
  hydrated: boolean
  setTrackers: (trackers: Record<TrackerCategory, TrackerEvent[]>) => void
  addEvent: (category: TrackerCategory, event: TrackerEvent) => void
  removeEvent: (category: TrackerCategory, eventId: string) => void
  toggleEventCompletion: (
    category: TrackerCategory,
    eventId: string,
    completed: boolean,
  ) => void
}

export const useTrackerStore = create<TrackerStore>((set) => ({
  trackers: {
    events: [],
    posts: [],
    projects: [],
  },
  hydrated: false,
  setTrackers: (trackers) =>
    set({
      trackers: sortTrackers(trackers),
      hydrated: true,
    }),
  addEvent: (category, event) =>
    set((state) => ({
      trackers: {
        ...state.trackers,
        [category]: sortEvents([event, ...state.trackers[category]]),
      },
    })),
  removeEvent: (category, eventId) =>
    set((state) => ({
      trackers: {
        ...state.trackers,
        [category]: state.trackers[category].filter(
          (event) => event.id !== eventId,
        ),
      },
    })),
  toggleEventCompletion: (category, eventId, completed) =>
    set((state) => ({
      trackers: {
        ...state.trackers,
        [category]: state.trackers[category].map((event) =>
          event.id === eventId ? { ...event, completed } : event,
        ),
      },
    })),
}))
