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

function ProjectFormFields({
  idPrefix,
  form,
  setForm,
  showErrors,
}: {
  idPrefix: string
  form: FormState
  setForm: React.Dispatch<React.SetStateAction<FormState>>
  showErrors: boolean
}) {
  const githubUrl = form.githubUrl.trim()
  const isInvalid = !isGitHubProjectLink(githubUrl)

  return (
    <FieldGroup>
      <Field data-invalid={showErrors && isInvalid}>
        <FieldLabel htmlFor={`${idPrefix}-github-repo-url`}>
          GitHub repository
        </FieldLabel>
        <Input
          id={`${idPrefix}-github-repo-url`}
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
          id={`${idPrefix}-finished`}
          checked={form.finished}
          onCheckedChange={(checked) =>
            setForm((current) => ({
              ...current,
              finished: checked === true,
            }))
          }
        />
        <FieldContent>
          <FieldLabel htmlFor={`${idPrefix}-finished`}>Finished</FieldLabel>
          <FieldDescription>Mark this project as complete.</FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  )
}

function getProjectDetails(form: FormState) {
  const githubUrl = form.githubUrl.trim()
  const parsedRepo = parseGitHubRepoUrl(githubUrl)

  if (!isGitHubProjectLink(githubUrl) || !parsedRepo) {
    return null
  }

  return {
    link: `https://github.com/${parsedRepo.owner}/${parsedRepo.repo}`,
    finished: form.finished,
  }
}

export function SubmitProjectDialog({ onAdd }: SubmitProjectDialogProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyFormState)
  const [showErrors, setShowErrors] = useState(false)

  function resetForm() {
    setForm(emptyFormState)
    setShowErrors(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      resetForm()
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowErrors(true)

    const details = getProjectDetails(form)
    if (!details) {
      return
    }

    try {
      await onAdd({
        ...details,
        id: createProjectId(),
      })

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
          <DialogTitle>Submit Project</DialogTitle>
          <DialogDescription>
            Add a GitHub repository to the officer portal.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <ProjectFormFields
            idPrefix="submit-project"
            form={form}
            setForm={setForm}
            showErrors={showErrors}
          />
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Submit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type EditProjectDialogProps = {
  project: Project | null
  onClose: () => void
  onUpdate: (project: Project) => void | Promise<void>
}

function EditProjectDialogContent({
  project,
  onClose,
  onUpdate,
}: {
  project: Project
  onClose: () => void
  onUpdate: (project: Project) => void | Promise<void>
}) {
  const [form, setForm] = useState<FormState>(() => formFromProject(project))
  const [showErrors, setShowErrors] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowErrors(true)

    const details = getProjectDetails(form)
    if (!details) {
      return
    }

    try {
      await onUpdate({
        ...details,
        id: project.id,
      })
      onClose()
    } catch {
      // Error is surfaced by the projects hook / parent UI.
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Edit Project</DialogTitle>
        <DialogDescription>
          Update this GitHub repository on the officer portal.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <ProjectFormFields
          idPrefix="edit-project"
          form={form}
          setForm={setForm}
          showErrors={showErrors}
        />
        <DialogFooter className="mt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}

export function EditProjectDialog({
  project,
  onClose,
  onUpdate,
}: EditProjectDialogProps) {
  return (
    <Dialog
      open={project != null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      {project ? (
        <EditProjectDialogContent
          key={project.id}
          project={project}
          onClose={onClose}
          onUpdate={onUpdate}
        />
      ) : null}
    </Dialog>
  )
}
