"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { parseGitHubRepoUrl } from "@/lib/github"

type FormState = {
  githubUrl: string
}

const emptyFormState: FormState = {
  githubUrl: "",
}

export function SubmitProjectDialog() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyFormState)
  const [showErrors, setShowErrors] = useState(false)

  const parsedRepo = parseGitHubRepoUrl(form.githubUrl.trim())
  const isInvalid = parsedRepo === null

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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowErrors(true)

    if (isInvalid) {
      return
    }

    setOpen(false)
    resetForm()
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
                  setForm({ githubUrl: event.target.value })
                }
              />
              {showErrors && isInvalid ? (
                <FieldError>
                  {form.githubUrl.trim()
                    ? "Enter a valid GitHub repository URL."
                    : "GitHub repository URL is required."}
                </FieldError>
              ) : null}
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
            <Button type="submit">Submit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
