import { Suspense } from "react"

import { GitHubProjectCard } from "@/components/projects/github-project-card"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const projectLinks = [
  "https://github.com/nomorepinto/open-karaoke",
  "https://github.com/nomorepinto/rn-mic-passthru",
  "https://github.com/nomorepinto/arcus-officer-portal"
] as const

function ProjectCardLoading() {
  return (
    <Card className="min-w-0 w-full">
      <div className="aspect-[1200/630] w-full animate-pulse bg-muted" />
      <CardHeader>
        <CardTitle className="text-muted-foreground">Loading project…</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function ProjectsPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 md:grid-cols-2">
        {projectLinks.map((githubUrl) => (
          <div key={githubUrl} className="min-w-0">
            <Suspense fallback={<ProjectCardLoading />}>
              <GitHubProjectCard githubUrl={githubUrl} />
            </Suspense>
          </div>
        ))}
      </div>
    </div>
  )
}
