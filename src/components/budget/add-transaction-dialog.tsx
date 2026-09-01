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

function TransactionFormFields({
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
  const parsedAmount = Number(form.amount)
  const isAmountInvalid =
    form.amount.trim() === "" || Number.isNaN(parsedAmount) || parsedAmount === 0

  return (
    <FieldGroup>
      <Field data-invalid={showErrors && !form.date}>
        <FieldLabel htmlFor={`${idPrefix}-date`}>Date</FieldLabel>
        <Input
          id={`${idPrefix}-date`}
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
        <FieldLabel htmlFor={`${idPrefix}-description`}>Description</FieldLabel>
        <Input
          id={`${idPrefix}-description`}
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
        <FieldLabel htmlFor={`${idPrefix}-category`}>Category</FieldLabel>
        <Input
          id={`${idPrefix}-category`}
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
        <FieldLabel htmlFor={`${idPrefix}-type`}>Type</FieldLabel>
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
            id={`${idPrefix}-type`}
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
        <FieldLabel htmlFor={`${idPrefix}-amount`}>Amount</FieldLabel>
        <Input
          id={`${idPrefix}-amount`}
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
  )
}

function getTransactionDetails(form: FormState) {
  const parsedAmount = Number(form.amount)
  const isAmountInvalid =
    form.amount.trim() === "" || Number.isNaN(parsedAmount) || parsedAmount === 0

  if (
    !form.date ||
    !form.description.trim() ||
    !form.category.trim() ||
    !form.type ||
    isAmountInvalid
  ) {
    return null
  }

  return {
    date: form.date,
    description: form.description.trim(),
    category: form.category.trim(),
    type: form.type,
    amount: normalizeTransactionAmount(parsedAmount, form.type),
  }
}

export function AddTransactionDialog({ onAdd }: AddTransactionDialogProps) {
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

    const details = getTransactionDetails(form)
    if (!details) {
      return
    }

    try {
      await onAdd({
        ...details,
        id: createTransactionId(),
      })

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
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Record a new budget transaction for the current period.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <TransactionFormFields
            idPrefix="add-transaction"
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
            <Button type="submit">Add Transaction</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type EditTransactionDialogProps = {
  transaction: BudgetTransaction | null
  onClose: () => void
  onUpdate: (transaction: BudgetTransaction) => void | Promise<void>
}

function EditTransactionDialogContent({
  transaction,
  onClose,
  onUpdate,
}: {
  transaction: BudgetTransaction
  onClose: () => void
  onUpdate: (transaction: BudgetTransaction) => void | Promise<void>
}) {
  const [form, setForm] = useState<FormState>(() =>
    formFromTransaction(transaction),
  )
  const [showErrors, setShowErrors] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowErrors(true)

    const details = getTransactionDetails(form)
    if (!details) {
      return
    }

    try {
      await onUpdate({
        ...details,
        id: transaction.id,
      })
      onClose()
    } catch {
      // Error is surfaced by the budget hook / parent UI.
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Edit Transaction</DialogTitle>
        <DialogDescription>
          Update this budget transaction for the current period.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit}>
        <TransactionFormFields
          idPrefix="edit-transaction"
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

export function EditTransactionDialog({
  transaction,
  onClose,
  onUpdate,
}: EditTransactionDialogProps) {
  return (
    <Dialog
      open={transaction != null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      {transaction ? (
        <EditTransactionDialogContent
          key={transaction.id}
          transaction={transaction}
          onClose={onClose}
          onUpdate={onUpdate}
        />
      ) : null}
    </Dialog>
  )
}
