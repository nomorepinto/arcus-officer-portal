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
import { fetchGitHubProjectFromUrl } from "@/lib/github"
import { cn } from "@/lib/utils"

type GitHubProjectCardProps = {
  githubUrl: string
  className?: string
}

export async function GitHubProjectCard({
  githubUrl,
  className,
}: GitHubProjectCardProps) {
  let project

  try {
    project = await fetchGitHubProjectFromUrl(githubUrl)
  } catch {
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
          <Badge variant="secondary" className="shrink-0 tabular-nums">
            <StarIcon className="size-3" />
            {project.stars.toLocaleString()}
          </Badge>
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
