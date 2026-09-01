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

function formFromEvent(event: TrackerEvent): FormState {
  return {
    name: event.name,
    targetDate: event.targetDate,
  }
}

function EventFormFields({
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
  return (
    <FieldGroup>
      <Field data-invalid={showErrors && !form.name.trim()}>
        <FieldLabel htmlFor={`${idPrefix}-name`}>Event</FieldLabel>
        <Input
          id={`${idPrefix}-name`}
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
        <FieldLabel htmlFor={`${idPrefix}-target-date`}>Target date</FieldLabel>
        <Input
          id={`${idPrefix}-target-date`}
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
  )
}

function getEventDetails(form: FormState) {
  if (!form.name.trim() || !form.targetDate) {
    return null
  }

  return {
    name: form.name.trim(),
    targetDate: form.targetDate,
  }
}

export function AddEventDialog({ onAdd }: AddEventDialogProps) {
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

    const details = getEventDetails(form)
    if (!details) {
      return
    }

    try {
      await onAdd({
        ...details,
        id: createTrackerEventId(),
        completed: false,
      })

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
          <DialogTitle>Add Event</DialogTitle>
          <DialogDescription>
            Create a new tracked event with a target date.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <EventFormFields
            idPrefix="add-event"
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
            <Button type="submit">Add Event</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type EditEventDialogProps = {
  event: TrackerEvent | null
  onClose: () => void
  onUpdate: (event: TrackerEvent) => void | Promise<void>
}

function EditEventDialogContent({
  event,
  onClose,
  onUpdate,
}: {
  event: TrackerEvent
  onClose: () => void
  onUpdate: (event: TrackerEvent) => void | Promise<void>
}) {
  const [form, setForm] = useState<FormState>(() => formFromEvent(event))
  const [showErrors, setShowErrors] = useState(false)

  async function handleSubmit(formEvent: React.FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    setShowErrors(true)

    const details = getEventDetails(form)
    if (!details) {
      return
    }

    try {
      await onUpdate({
        ...details,
        id: event.id,
        completed: event.completed,
      })
      onClose()
    } catch {
      // Error is surfaced by the trackers hook / parent UI.
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Edit Event</DialogTitle>
        <DialogDescription>
          Update this tracked event and its target date.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <EventFormFields
          idPrefix="edit-event"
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

export function EditEventDialog({
  event,
  onClose,
  onUpdate,
}: EditEventDialogProps) {
  return (
    <Dialog
      open={event != null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      {event ? (
        <EditEventDialogContent
          key={event.id}
          event={event}
          onClose={onClose}
          onUpdate={onUpdate}
        />
      ) : null}
    </Dialog>
  )
}
