"use client"

import { FolderGit2Icon, TrashIcon } from "lucide-react"

import { GitHubProjectCard } from "@/components/projects/github-project-card"
import { SubmitProjectDialog } from "@/components/projects/submit-project-dialog"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { useProjects } from "@/hooks/use-projects"

export function ProjectsList() {
  const { projects, isLoading, error, addProject, deleteProject } =
    useProjects()

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6">
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : isLoading ? (
        <p className="text-sm text-muted-foreground">Loading projects…</p>
      ) : projects.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderGit2Icon />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Submit a GitHub repository to add it to the officer portal.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <ContextMenu key={project.id}>
              <ContextMenuTrigger
                render={<div className="min-w-0 cursor-context-menu" />}
              >
                <GitHubProjectCard
                  githubUrl={project.link}
                  finished={project.finished}
                />
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem
                  variant="destructive"
                  onClick={() => {
                    void deleteProject(project.id)
                  }}
                >
                  <TrashIcon />
                  Delete
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}
        </div>
      )}
      <SubmitProjectDialog onAdd={addProject} />
    </div>
  )
}
