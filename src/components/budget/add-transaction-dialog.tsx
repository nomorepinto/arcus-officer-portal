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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  type BudgetTransaction,
  type BudgetTransactionType,
  createTransactionId,
  normalizeTransactionAmount,
  transactionTypeOptions,
} from "@/lib/budget-data"

type AddTransactionDialogProps = {
  onAdd: (transaction: BudgetTransaction) => void | Promise<void>
  onUpdate?: (transaction: BudgetTransaction) => void | Promise<void>
  editingTransaction?: BudgetTransaction | null
  onEditingChange?: (transaction: BudgetTransaction | null) => void
}

type FormState = {
  date: string
  description: string
  category: string
  type: BudgetTransactionType | ""
  amount: string
}

const emptyFormState: FormState = {
  date: "",
  description: "",
  category: "",
  type: "",
  amount: "",
}

function formFromTransaction(transaction: BudgetTransaction): FormState {
  return {
    date: transaction.date,
    description: transaction.description,
    category: transaction.category,
    type: transaction.type,
    amount: String(Math.abs(transaction.amount)),
  }
}

export function AddTransactionDialog({
  onAdd,
  onUpdate,
  editingTransaction = null,
  onEditingChange,
}: AddTransactionDialogProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState<FormState>(emptyFormState)
  const [showErrors, setShowErrors] = useState(false)
  const [filledForId, setFilledForId] = useState<string | null>(null)

  const isEditing = editingTransaction != null
  const open = createOpen || isEditing
  const editingId = editingTransaction?.id ?? null

  if (editingId !== filledForId) {
    setFilledForId(editingId)
    if (editingTransaction) {
      setForm(formFromTransaction(editingTransaction))
      setShowErrors(false)
    }
  }

  const parsedAmount = Number(form.amount)
  const isAmountInvalid =
    form.amount.trim() === "" || Number.isNaN(parsedAmount) || parsedAmount === 0
  const isInvalid =
    !form.date ||
    !form.description.trim() ||
    !form.category.trim() ||
    !form.type ||
    isAmountInvalid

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

    if (isInvalid || !form.type) {
      return
    }

    const details = {
      date: form.date,
      description: form.description.trim(),
      category: form.category.trim(),
      type: form.type,
      amount: normalizeTransactionAmount(parsedAmount, form.type),
    }

    try {
      if (editingTransaction) {
        if (!onUpdate) return
        await onUpdate({
          ...details,
          id: editingTransaction.id,
        })
      } else {
        await onAdd({
          ...details,
          id: createTransactionId(),
        })
      }

      handleOpenChange(false)
    } catch {
      // Error is surfaced by the budget hook / parent UI.
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        Add Transaction
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this budget transaction for the current period."
              : "Record a new budget transaction for the current period."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field data-invalid={showErrors && !form.date}>
              <FieldLabel htmlFor="transaction-date">Date</FieldLabel>
              <Input
                id="transaction-date"
                type="date"
                value={form.date}
                aria-invalid={showErrors && !form.date}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                  }))
                }
              />
              {showErrors && !form.date ? (
                <FieldError>Date is required.</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={showErrors && !form.description.trim()}>
              <FieldLabel htmlFor="transaction-description">
                Description
              </FieldLabel>
              <Input
                id="transaction-description"
                value={form.description}
                aria-invalid={showErrors && !form.description.trim()}
                placeholder="Office supplies restock"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
              />
              {showErrors && !form.description.trim() ? (
                <FieldError>Description is required.</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={showErrors && !form.category.trim()}>
              <FieldLabel htmlFor="transaction-category">Category</FieldLabel>
              <Input
                id="transaction-category"
                value={form.category}
                aria-invalid={showErrors && !form.category.trim()}
                placeholder="Operations"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
              />
              {showErrors && !form.category.trim() ? (
                <FieldError>Category is required.</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={showErrors && !form.type}>
              <FieldLabel htmlFor="transaction-type">Type</FieldLabel>
              <Select
                value={form.type}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    type: (value ?? "") as BudgetTransactionType | "",
                  }))
                }
              >
                <SelectTrigger
                  id="transaction-type"
                  className="w-full"
                  aria-invalid={showErrors && !form.type}
                >
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {transactionTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {showErrors && !form.type ? (
                <FieldError>Type is required.</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={showErrors && isAmountInvalid}>
              <FieldLabel htmlFor="transaction-amount">Amount</FieldLabel>
              <Input
                id="transaction-amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                aria-invalid={showErrors && isAmountInvalid}
                placeholder="0.00"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    amount: event.target.value,
                  }))
                }
              />
              {showErrors && isAmountInvalid ? (
                <FieldError>Enter a valid amount.</FieldError>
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
              {isEditing ? "Save Changes" : "Add Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
