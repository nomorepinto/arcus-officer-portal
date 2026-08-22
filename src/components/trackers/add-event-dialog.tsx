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
import {
  type TrackerEvent,
  createTrackerEventId,
} from "@/lib/tracker-data"

type AddEventDialogProps = {
  onAdd: (event: TrackerEvent) => void | Promise<void>
}

type FormState = {
  name: string
  targetDate: string
}

const emptyFormState: FormState = {
  name: "",
  targetDate: "",
}

export function AddEventDialog({ onAdd }: AddEventDialogProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyFormState)
  const [showErrors, setShowErrors] = useState(false)

  const isInvalid = !form.name.trim() || !form.targetDate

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

    if (isInvalid) {
      return
    }

    try {
      await onAdd({
        id: createTrackerEventId(),
        name: form.name.trim(),
        targetDate: form.targetDate,
        completed: false,
      })

      setOpen(false)
      resetForm()
    } catch {
      // Error is surfaced by the trackers hook / parent UI.
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        Add Event
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Event</DialogTitle>
          <DialogDescription>
            Create a new tracked event with a target date.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field data-invalid={showErrors && !form.name.trim()}>
              <FieldLabel htmlFor="event-name">Event</FieldLabel>
              <Input
                id="event-name"
                value={form.name}
                aria-invalid={showErrors && !form.name.trim()}
                placeholder="Quarterly budget review"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
              {showErrors && !form.name.trim() ? (
                <FieldError>Event name is required.</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={showErrors && !form.targetDate}>
              <FieldLabel htmlFor="event-target-date">Target date</FieldLabel>
              <Input
                id="event-target-date"
                type="date"
                value={form.targetDate}
                aria-invalid={showErrors && !form.targetDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    targetDate: event.target.value,
                  }))
                }
              />
              {showErrors && !form.targetDate ? (
                <FieldError>Target date is required.</FieldError>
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
            <Button type="submit">Add Event</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
