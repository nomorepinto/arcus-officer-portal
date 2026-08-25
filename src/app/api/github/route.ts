import { NextResponse } from "next/server"

import { fetchGitHubProjectFromUrl, parseGitHubRepoUrl } from "@/lib/github"

export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url")

  if (!url || !parseGitHubRepoUrl(url)) {
    return NextResponse.json(
      { error: "Invalid GitHub repository URL" },
      { status: 400 },
    )
  }

  try {
    const project = await fetchGitHubProjectFromUrl(url)
    return NextResponse.json({ project })
  } catch (error) {
    console.error("Failed to fetch GitHub project", error)
    return NextResponse.json(
      { error: "Failed to load GitHub project" },
      { status: 502 },
    )
  }
}
