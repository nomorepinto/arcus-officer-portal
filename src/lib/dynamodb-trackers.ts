import {
  DeleteCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb"

import {
  sortTrackerEvents,
  type TrackerCategory,
  type TrackerEvent,
} from "@/lib/tracker-data"
import { docClient, getTableName } from "@/lib/dynamodb"

const EVENT_PK_PREFIX = "EVENT#"

const trackerCategories = ["events", "posts", "projects"] as const

function isTrackerCategory(value: unknown): value is TrackerCategory {
  return (
    typeof value === "string" &&
    trackerCategories.includes(value as TrackerCategory)
  )
}

type TrackerEventItem = TrackerEvent & {
  PK: string
  SK: TrackerCategory
}

function toEvent(item: Record<string, unknown>): {
  category: TrackerCategory
  event: TrackerEvent
} | null {
  if (!isTrackerCategory(item.SK)) {
    return null
  }

  return {
    category: item.SK,
    event: {
      id: String(item.id ?? String(item.PK).replace(EVENT_PK_PREFIX, "")),
      name: String(item.name),
      targetDate: String(item.targetDate),
      completed: Boolean(item.completed),
    },
  }
}

export async function listTrackerEvents(): Promise<
  Record<TrackerCategory, TrackerEvent[]>
> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: getTableName(),
      FilterExpression: "begins_with(PK, :prefix)",
      ExpressionAttributeValues: {
        ":prefix": EVENT_PK_PREFIX,
      },
    }),
  )

  const trackers: Record<TrackerCategory, TrackerEvent[]> = {
    events: [],
    posts: [],
    projects: [],
  }

  for (const item of result.Items ?? []) {
    const parsed = toEvent(item)
    if (!parsed) continue
    trackers[parsed.category].push(parsed.event)
  }

  return {
    events: sortTrackerEvents(trackers.events),
    posts: sortTrackerEvents(trackers.posts),
    projects: sortTrackerEvents(trackers.projects),
  }
}

export async function putTrackerEvent(
  category: TrackerCategory,
  event: TrackerEvent,
): Promise<TrackerEvent> {
  const item: TrackerEventItem = {
    PK: `${EVENT_PK_PREFIX}${event.id}`,
    SK: category,
    ...event,
  }

  await docClient.send(
    new PutCommand({
      TableName: getTableName(),
      Item: item,
    }),
  )

  return event
}

export async function updateTrackerEventCompletion(
  category: TrackerCategory,
  eventId: string,
  completed: boolean,
): Promise<void> {
  await docClient.send(
    new UpdateCommand({
      TableName: getTableName(),
      Key: {
        PK: `${EVENT_PK_PREFIX}${eventId}`,
        SK: category,
      },
      UpdateExpression: "SET completed = :completed",
      ExpressionAttributeValues: {
        ":completed": completed,
      },
    }),
  )
}

export async function deleteTrackerEvent(
  category: TrackerCategory,
  eventId: string,
): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: getTableName(),
      Key: {
        PK: `${EVENT_PK_PREFIX}${eventId}`,
        SK: category,
      },
    }),
  )
}
