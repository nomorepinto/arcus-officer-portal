import { NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/session"
import { parseGitHubRepoUrl } from "@/lib/github"
import type { Project } from "@/lib/project-data"
import { deleteProject, listProjects, putProject } from "@/lib/dynamodb-projects"

function isProject(value: unknown): value is Project {
  if (!value || typeof value !== "object") return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.link === "string" &&
    typeof item.finished === "boolean"
  )
}

export async function GET() {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const projects = await listProjects()
    return auth.applyCookies(NextResponse.json({ projects }))
  } catch (error) {
    console.error("Failed to list projects", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to load projects" },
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

    if (!isProject(body) || !body.id.trim() || !parseGitHubRepoUrl(body.link)) {
      return auth.applyCookies(
        NextResponse.json({ error: "Invalid project" }, { status: 400 }),
      )
    }

    const project = await putProject({
      id: body.id.trim(),
      link: body.link.trim(),
      finished: body.finished,
    })
    return auth.applyCookies(NextResponse.json({ project }, { status: 201 }))
  } catch (error) {
    console.error("Failed to create project", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to create project" },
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

    if (!isProject(body) || !body.id.trim() || !parseGitHubRepoUrl(body.link)) {
      return auth.applyCookies(
        NextResponse.json({ error: "Invalid project" }, { status: 400 }),
      )
    }

    const project = await putProject({
      id: body.id.trim(),
      link: body.link.trim(),
      finished: body.finished,
    })
    return auth.applyCookies(NextResponse.json({ project }))
  } catch (error) {
    console.error("Failed to update project", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to update project" },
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
    const projectId = body?.projectId

    if (typeof projectId !== "string" || !projectId) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid project id" },
          { status: 400 },
        ),
      )
    }

    await deleteProject(projectId)
    return auth.applyCookies(NextResponse.json({ projectId }))
  } catch (error) {
    console.error("Failed to delete project", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to delete project" },
        { status: 500 },
      ),
    )
  }
}
