import { DeleteCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb"

import type { Project } from "@/lib/project-data"
import { docClient, getTableName } from "@/lib/dynamodb"

const PROJECT_PK = "PROJECT"

type ProjectItem = {
  PK: string
  SK: string
  Link: string
  Finished: boolean
}

function toProject(item: Record<string, unknown>): Project {
  return {
    id: String(item.SK),
    link: String(item.Link),
    finished: item.Finished === true,
  }
}

export async function listProjects(): Promise<Project[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: getTableName(),
      KeyConditionExpression: "PK = :pk",
      ExpressionAttributeValues: {
        ":pk": PROJECT_PK,
      },
    }),
  )

  return (result.Items ?? [])
    .filter(
      (item) => typeof item.SK === "string" && typeof item.Link === "string",
    )
    .map((item) => toProject(item))
}

export async function putProject(project: Project): Promise<Project> {
  const item: ProjectItem = {
    PK: PROJECT_PK,
    SK: project.id,
    Link: project.link,
    Finished: project.finished,
  }

  await docClient.send(
    new PutCommand({
      TableName: getTableName(),
      Item: item,
    }),
  )

  return project
}

export async function deleteProject(projectId: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: getTableName(),
      Key: {
        PK: PROJECT_PK,
        SK: projectId,
      },
    }),
  )
}
