"use client"

import { useState } from "react"
import {
  ChevronDownIcon,
  FolderGit2Icon,
  PencilIcon,
  TrashIcon,
} from "lucide-react"

import { GitHubProjectCard } from "@/components/projects/github-project-card"
import { EditProjectDialog, SubmitProjectDialog } from "@/components/projects/submit-project-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { useProjects } from "@/hooks/use-projects"
import type { Project } from "@/lib/project-data"

type ProjectSectionProps = {
  title: string
  emptyMessage: string
  projects: Project[]
  onEdit: (project: Project) => void
  onDelete: (projectId: string) => void
}

function ProjectSection({
  title,
  emptyMessage,
  projects,
  onEdit,
  onDelete,
}: ProjectSectionProps) {
  return (
    <Collapsible defaultOpen className="flex flex-col gap-4">
      <CollapsibleTrigger
        render={
          <Button
            variant="ghost"
            className="h-auto w-full justify-between px-2 py-1.5"
          />
        }
      >
        <span className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
          {title}
          <Badge variant="secondary">{projects.length}</Badge>
        </span>
        <ChevronDownIcon
          data-icon="inline-end"
          className="transition-transform group-data-panel-open/button:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted>
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          <div className="grid min-h-0 grid-cols-1 gap-6 md:grid-cols-2">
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
                    onClick={() => {
                      onEdit(project)
                    }}
                  >
                    <PencilIcon />
                    Edit
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    variant="destructive"
                    onClick={() => {
                      void onDelete(project.id)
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
      </CollapsibleContent>
    </Collapsible>
  )
}

export function ProjectsList() {
  const { projects, isLoading, error, addProject, updateProject, deleteProject } =
    useProjects()
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const unfinishedProjects = projects.filter((project) => !project.finished)
  const finishedProjects = projects.filter((project) => project.finished)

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
        <div className="flex min-h-0 flex-1 flex-col gap-8">
          <ProjectSection
            title="Unfinished projects"
            emptyMessage="No unfinished projects."
            projects={unfinishedProjects}
            onEdit={setEditingProject}
            onDelete={deleteProject}
          />
          <Separator />
          <ProjectSection
            title="Finished projects"
            emptyMessage="No finished projects."
            projects={finishedProjects}
            onEdit={setEditingProject}
            onDelete={deleteProject}
          />
        </div>
      )}
      <SubmitProjectDialog onAdd={addProject} />
      <EditProjectDialog
        project={editingProject}
        onClose={() => setEditingProject(null)}
        onUpdate={updateProject}
      />
    </div>
  )
}
