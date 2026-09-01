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

import {
  sortTrackerEvents,
  type TrackerCategory,
  type TrackerEvent,
} from "@/lib/tracker-data"

function sortTrackers(
  trackers: Record<TrackerCategory, TrackerEvent[]>,
): Record<TrackerCategory, TrackerEvent[]> {
  return {
    events: sortTrackerEvents(trackers.events),
    posts: sortTrackerEvents(trackers.posts),
    projects: sortTrackerEvents(trackers.projects),
  }
}

type TrackerStore = {
  trackers: Record<TrackerCategory, TrackerEvent[]>
  hydrated: boolean
  setTrackers: (trackers: Record<TrackerCategory, TrackerEvent[]>) => void
  addEvent: (category: TrackerCategory, event: TrackerEvent) => void
  updateEvent: (category: TrackerCategory, event: TrackerEvent) => void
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
        [category]: sortTrackerEvents([event, ...state.trackers[category]]),
      },
    })),
  updateEvent: (category, event) =>
    set((state) => ({
      trackers: {
        ...state.trackers,
        [category]: sortTrackerEvents(
          state.trackers[category].map((item) =>
            item.id === event.id ? event : item,
          ),
        ),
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
