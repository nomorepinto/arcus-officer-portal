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
  onUpdate?: (event: TrackerEvent) => void | Promise<void>
  editingEvent?: TrackerEvent | null
  onEditingChange?: (event: TrackerEvent | null) => void
}

type FormState = {
  name: string
  targetDate: string
}

const emptyFormState: FormState = {
  name: "",
  targetDate: "",
}

function formFromEvent(event: TrackerEvent): FormState {
  return {
    name: event.name,
    targetDate: event.targetDate,
  }
}

export function AddEventDialog({
  onAdd,
  onUpdate,
  editingEvent = null,
  onEditingChange,
}: AddEventDialogProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyFormState)
  const [showErrors, setShowErrors] = useState(false)
  const [filledForId, setFilledForId] = useState<string | null>(null)

  const isEditing = editingEvent != null
  const open = createOpen || isEditing
  const editingId = editingEvent?.id ?? null

  if (editingId !== filledForId) {
    setFilledForId(editingId)
    if (editingEvent) {
      setForm(formFromEvent(editingEvent))
      setShowErrors(false)
    }
  }

  const isInvalid = !form.name.trim() || !form.targetDate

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

    if (isInvalid) {
      return
    }

    const details = {
      name: form.name.trim(),
      targetDate: form.targetDate,
    }

    try {
      if (editingEvent) {
        if (!onUpdate) return
        await onUpdate({
          ...details,
          id: editingEvent.id,
          completed: editingEvent.completed,
        })
      } else {
        await onAdd({
          ...details,
          id: createTrackerEventId(),
          completed: false,
        })
      }

      handleOpenChange(false)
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
          <DialogTitle>{isEditing ? "Edit Event" : "Add Event"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this tracked event and its target date."
              : "Create a new tracked event with a target date."}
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
            <Button type="submit">
              {isEditing ? "Save Changes" : "Add Event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
