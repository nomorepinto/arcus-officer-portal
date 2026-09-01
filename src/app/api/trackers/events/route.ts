import { NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/session"
import type { TrackerCategory, TrackerEvent } from "@/lib/tracker-data"
import {
  deleteTrackerEvent,
  listTrackerEvents,
  putTrackerEvent,
  updateTrackerEventCompletion,
} from "@/lib/dynamodb-trackers"

const trackerCategories = ["events", "posts", "projects"] as const

function isTrackerCategory(value: unknown): value is TrackerCategory {
  return (
    typeof value === "string" &&
    trackerCategories.includes(value as TrackerCategory)
  )
}

function isTrackerEvent(value: unknown): value is TrackerEvent {
  if (!value || typeof value !== "object") return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.targetDate === "string" &&
    typeof item.completed === "boolean"
  )
}

export async function GET() {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const trackers = await listTrackerEvents()
    return auth.applyCookies(NextResponse.json({ trackers }))
  } catch (error) {
    console.error("Failed to list tracker events", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to load tracker events" },
        { status: 500 },
      ),
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const category = body?.category
    const event = body?.event

    if (!isTrackerCategory(category) || !isTrackerEvent(event)) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid tracker event" },
          { status: 400 },
        ),
      )
    }

    const saved = await putTrackerEvent(category, event)
    return auth.applyCookies(
      NextResponse.json({ category, event: saved }, { status: 201 }),
    )
  } catch (error) {
    console.error("Failed to create tracker event", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to create tracker event" },
        { status: 500 },
      ),
    )
  }
}

export async function PUT(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const category = body?.category
    const event = body?.event

    if (!isTrackerCategory(category) || !isTrackerEvent(event)) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid tracker event" },
          { status: 400 },
        ),
      )
    }

    const saved = await putTrackerEvent(category, event)
    return auth.applyCookies(NextResponse.json({ category, event: saved }))
  } catch (error) {
    console.error("Failed to update tracker event", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to update tracker event" },
        { status: 500 },
      ),
    )
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const category = body?.category
    const eventId = body?.eventId
    const completed = body?.completed

    if (
      !isTrackerCategory(category) ||
      typeof eventId !== "string" ||
      typeof completed !== "boolean"
    ) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid tracker update" },
          { status: 400 },
        ),
      )
    }

    await updateTrackerEventCompletion(category, eventId, completed)
    return auth.applyCookies(NextResponse.json({ category, eventId, completed }))
  } catch (error) {
    console.error("Failed to update tracker event", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to update tracker event" },
        { status: 500 },
      ),
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const category = body?.category
    const eventId = body?.eventId

    if (!isTrackerCategory(category) || typeof eventId !== "string") {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid tracker delete" },
          { status: 400 },
        ),
      )
    }

    await deleteTrackerEvent(category, eventId)
    return auth.applyCookies(NextResponse.json({ category, eventId }))
  } catch (error) {
    console.error("Failed to delete tracker event", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to delete tracker event" },
        { status: 500 },
      ),
    )
  }
}
