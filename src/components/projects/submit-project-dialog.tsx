"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  isGitHubProjectLink,
  parseGitHubRepoUrl,
} from "@/lib/github"
import { createProjectId, type Project } from "@/lib/project-data"

type SubmitProjectDialogProps = {
  onAdd: (project: Project) => void | Promise<void>
  onUpdate?: (project: Project) => void | Promise<void>
  editingProject?: Project | null
  onEditingChange?: (project: Project | null) => void
}

type FormState = {
  githubUrl: string
  finished: boolean
}

const emptyFormState: FormState = {
  githubUrl: "",
  finished: false,
}

function formFromProject(project: Project): FormState {
  return {
    githubUrl: project.link,
    finished: project.finished,
  }
}

export function SubmitProjectDialog({
  onAdd,
  onUpdate,
  editingProject = null,
  onEditingChange,
}: SubmitProjectDialogProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyFormState)
  const [showErrors, setShowErrors] = useState(false)
  const [filledForId, setFilledForId] = useState<string | null>(null)

  const isEditing = editingProject != null
  const open = createOpen || isEditing
  const editingId = editingProject?.id ?? null

  if (editingId !== filledForId) {
    setFilledForId(editingId)
    if (editingProject) {
      setForm(formFromProject(editingProject))
      setShowErrors(false)
    }
  }

  const githubUrl = form.githubUrl.trim()
  const parsedRepo = parseGitHubRepoUrl(githubUrl)
  const isInvalid = !isGitHubProjectLink(githubUrl)

  function resetForm() {
    setForm(emptyFormState)
    setShowErrors(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      if (!isEditing) {
        setCreateOpen(true)
      }
      return
    }

    setCreateOpen(false)
    resetForm()
    onEditingChange?.(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowErrors(true)

    if (isInvalid || !parsedRepo) {
      return
    }

    const details = {
      link: `https://github.com/${parsedRepo.owner}/${parsedRepo.repo}`,
      finished: form.finished,
    }

    try {
      if (editingProject) {
        if (!onUpdate) return
        await onUpdate({
          ...details,
          id: editingProject.id,
        })
      } else {
        await onAdd({
          ...details,
          id: createProjectId(),
        })
      }

      handleOpenChange(false)
    } catch {
      // Error is surfaced by the projects hook / parent UI.
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            size="sm"
            className="fixed bottom-6 left-1/2 -translate-x-1/2"
          />
        }
      >
        <PlusIcon data-icon="inline-start" />
        Submit Project
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Project" : "Submit Project"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this GitHub repository on the officer portal."
              : "Add a GitHub repository to the officer portal."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field data-invalid={showErrors && isInvalid}>
              <FieldLabel htmlFor="github-repo-url">
                GitHub repository
              </FieldLabel>
              <Input
                id="github-repo-url"
                inputMode="url"
                autoComplete="url"
                placeholder="https://github.com/owner/repo"
                value={form.githubUrl}
                aria-invalid={showErrors && isInvalid}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    githubUrl: event.target.value,
                  }))
                }
              />
              {showErrors && isInvalid ? (
                <FieldError>
                  {githubUrl
                    ? "Only GitHub repository links are accepted (github.com/owner/repo)."
                    : "GitHub repository URL is required."}
                </FieldError>
              ) : (
                <FieldDescription>
                  Must be a github.com owner/repo link.
                </FieldDescription>
              )}
            </Field>

            <Field orientation="horizontal">
              <Checkbox
                id="project-finished"
                checked={form.finished}
                onCheckedChange={(checked) =>
                  setForm((current) => ({
                    ...current,
                    finished: checked === true,
                  }))
                }
              />
              <FieldContent>
                <FieldLabel htmlFor="project-finished">Finished</FieldLabel>
                <FieldDescription>
                  Mark this project as complete.
                </FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEditing ? "Save Changes" : "Submit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
