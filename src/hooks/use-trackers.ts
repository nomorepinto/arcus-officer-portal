"use client"

import { useEffect, useState } from "react"

import { apiFetch } from "@/lib/auth/api-fetch"
import type { TrackerCategory, TrackerEvent } from "@/lib/tracker-data"
import { useTrackerStore } from "@/stores/tracker-store"

type UseTrackersResult = {
  trackers: Record<TrackerCategory, TrackerEvent[]>
  isLoading: boolean
  error: string | null
  addEvent: (category: TrackerCategory, event: TrackerEvent) => Promise<void>
  updateEvent: (category: TrackerCategory, event: TrackerEvent) => Promise<void>
  deleteEvent: (category: TrackerCategory, eventId: string) => Promise<void>
  toggleEventCompletion: (
    category: TrackerCategory,
    eventId: string,
    completed: boolean,
  ) => Promise<void>
}

export function useTrackers(): UseTrackersResult {
  const trackers = useTrackerStore((state) => state.trackers)
  const hydrated = useTrackerStore((state) => state.hydrated)
  const setTrackers = useTrackerStore((state) => state.setTrackers)
  const addEventLocal = useTrackerStore((state) => state.addEvent)
  const updateEventLocal = useTrackerStore((state) => state.updateEvent)
  const removeEventLocal = useTrackerStore((state) => state.removeEvent)
  const toggleEventCompletionLocal = useTrackerStore(
    (state) => state.toggleEventCompletion,
  )

  const [isLoading, setIsLoading] = useState(!hydrated)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (hydrated) {
      setIsLoading(false)
      return
    }

    let cancelled = false

    async function loadTrackers() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await apiFetch("/api/trackers/events")
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? "Failed to load tracker events")
        }

        if (!cancelled) {
          setTrackers(
            data.trackers ?? {
              events: [],
              posts: [],
              projects: [],
            },
          )
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load tracker events",
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadTrackers()

    return () => {
      cancelled = true
    }
  }, [hydrated, setTrackers])

  async function addEvent(category: TrackerCategory, event: TrackerEvent) {
    setError(null)

    const response = await apiFetch("/api/trackers/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, event }),
    })
    const data = await response.json()

    if (!response.ok) {
      const message = data.error ?? "Failed to create tracker event"
      setError(message)
      throw new Error(message)
    }

    addEventLocal(category, data.event ?? event)
  }

  async function updateEvent(category: TrackerCategory, event: TrackerEvent) {
    setError(null)

    const response = await apiFetch("/api/trackers/events", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, event }),
    })
    const data = await response.json()

    if (!response.ok) {
      const message = data.error ?? "Failed to update tracker event"
      setError(message)
      throw new Error(message)
    }

    updateEventLocal(category, data.event ?? event)
  }

  async function deleteEvent(category: TrackerCategory, eventId: string) {
    setError(null)

    const previous = trackers[category].find((event) => event.id === eventId)
    removeEventLocal(category, eventId)

    try {
      const response = await apiFetch("/api/trackers/events", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, eventId }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to delete tracker event")
      }
    } catch (deleteError) {
      if (previous) {
        addEventLocal(category, previous)
      }

      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete tracker event"
      setError(message)
      throw deleteError
    }
  }

  async function toggleEventCompletion(
    category: TrackerCategory,
    eventId: string,
    completed: boolean,
  ) {
    setError(null)

    const previous = trackers[category].find((event) => event.id === eventId)
    toggleEventCompletionLocal(category, eventId, completed)

    try {
      const response = await apiFetch("/api/trackers/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, eventId, completed }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to update tracker event")
      }
    } catch (updateError) {
      if (previous) {
        toggleEventCompletionLocal(category, eventId, previous.completed)
      }

      const message =
        updateError instanceof Error
          ? updateError.message
          : "Failed to update tracker event"
      setError(message)
      throw updateError
    }
  }

  return {
    trackers,
    isLoading,
    error,
    addEvent,
    updateEvent,
    deleteEvent,
    toggleEventCompletion,
  }
}
