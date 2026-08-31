import { NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/session"
import { fetchGitHubProjectFromUrl, parseGitHubRepoUrl } from "@/lib/github"

export async function GET(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  const url = new URL(request.url).searchParams.get("url")

  if (!url || !parseGitHubRepoUrl(url)) {
    return auth.applyCookies(
      NextResponse.json(
        { error: "Invalid GitHub repository URL" },
        { status: 400 },
      ),
    )
  }

  try {
    const project = await fetchGitHubProjectFromUrl(url)
    return auth.applyCookies(NextResponse.json({ project }))
  } catch (error) {
    console.error("Failed to fetch GitHub project", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to load GitHub project" },
        { status: 502 },
      ),
    )
  }
}
