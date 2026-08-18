import { create } from "zustand"

import {
  eventsTrackerEvents,
  milestonesTrackerEvents,
  postsTrackerEvents,
  projectsTrackerEvents,
  type TrackerCategory,
  type TrackerEvent,
} from "@/lib/tracker-data"

function sortEvents(events: TrackerEvent[]) {
  return [...events].sort((left, right) =>
    left.targetDate.localeCompare(right.targetDate),
  )
}

const initialTrackers: Record<TrackerCategory, TrackerEvent[]> = {
  events: eventsTrackerEvents,
  posts: postsTrackerEvents,
  projects: projectsTrackerEvents,
  milestones: milestonesTrackerEvents,
}

type TrackerStore = {
  trackers: Record<TrackerCategory, TrackerEvent[]>
  addEvent: (category: TrackerCategory, event: TrackerEvent) => void
  toggleEventCompletion: (
    category: TrackerCategory,
    eventId: string,
    completed: boolean,
  ) => void
}

export const useTrackerStore = create<TrackerStore>((set) => ({
  trackers: {
    events: sortEvents(initialTrackers.events),
    posts: sortEvents(initialTrackers.posts),
    projects: sortEvents(initialTrackers.projects),
    milestones: sortEvents(initialTrackers.milestones),
  },
  addEvent: (category, event) =>
    set((state) => ({
      trackers: {
        ...state.trackers,
        [category]: sortEvents([event, ...state.trackers[category]]),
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
