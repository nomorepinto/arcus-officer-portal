"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ExternalLinkIcon, StarIcon } from "lucide-react"

import { ProjectReadme } from "@/components/projects/project-readme"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { apiFetch } from "@/lib/auth/api-fetch"
import type { GitHubProjectData } from "@/lib/github"
import { cn } from "@/lib/utils"

type GitHubProjectCardProps = {
  githubUrl: string
  finished?: boolean
  className?: string
}

function ProjectCardLoading({ className }: { className?: string }) {
  return (
    <Card className={cn("min-w-0 w-full", className)}>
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

export function GitHubProjectCard({
  githubUrl,
  finished = false,
  className,
}: GitHubProjectCardProps) {
  const [project, setProject] = useState<GitHubProjectData | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadProject() {
      setProject(null)
      setFailed(false)

      try {
        const response = await apiFetch(
          `/api/github?url=${encodeURIComponent(githubUrl)}`,
        )
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? "Failed to load GitHub project")
        }

        if (!cancelled) {
          setProject(data.project)
        }
      } catch {
        if (!cancelled) {
          setFailed(true)
        }
      }
    }

    void loadProject()

    return () => {
      cancelled = true
    }
  }, [githubUrl])

  if (failed) {
    return (
      <Card className={cn("min-w-0 w-full overflow-hidden", className)}>
        <CardHeader>
          <CardTitle>Unable to load project</CardTitle>
          <CardDescription>
            Could not fetch repository data for{" "}
            <span className="font-mono">{githubUrl}</span>.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!project) {
    return <ProjectCardLoading className={className} />
  }

  return (
    <Card className={cn("min-w-0 w-full overflow-hidden", className)}>
      <div className="relative aspect-[1200/630] w-full bg-muted">
        <Image
          src={project.thumbnailUrl}
          alt={`${project.fullName} preview`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 768px"
          priority
        />
      </div>

      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">
              <Link
                href={project.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:underline"
              >
                {project.fullName}
                <ExternalLinkIcon className="size-3.5 shrink-0" />
              </Link>
            </CardTitle>
            {project.description ? (
              <CardDescription className="mt-1">
                {project.description}
              </CardDescription>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Badge variant={finished ? "default" : "outline"}>
              {finished ? "Finished" : "In progress"}
            </Badge>
            <Badge variant="secondary" className="tabular-nums">
              <StarIcon className="size-3" />
              {project.stars.toLocaleString()}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="min-h-0 flex-1">
        {project.readme ? (
          <ScrollArea className="h-[28rem] pr-4">
            <ProjectReadme content={project.readme} />
          </ScrollArea>
        ) : (
          <p className="text-sm text-muted-foreground">
            This repository does not have a README.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
