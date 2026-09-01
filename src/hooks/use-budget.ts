"use client"

import { useEffect, useState } from "react"

import { apiFetch } from "@/lib/auth/api-fetch"
import {
  calculateBudgetFromTransactions,
  type BudgetTransaction,
  type CurrentBudget,
} from "@/lib/budget-data"
import { useBudgetStore } from "@/stores/budget-store"

type UseBudgetResult = {
  transactions: BudgetTransaction[]
  budget: CurrentBudget
  isLoading: boolean
  error: string | null
  addTransaction: (transaction: BudgetTransaction) => Promise<void>
  updateTransaction: (transaction: BudgetTransaction) => Promise<void>
  deleteTransaction: (transactionId: string) => Promise<void>
}

export function useBudget(): UseBudgetResult {
  const transactions = useBudgetStore((state) => state.transactions)
  const hydrated = useBudgetStore((state) => state.hydrated)
  const setTransactions = useBudgetStore((state) => state.setTransactions)
  const addTransactionLocal = useBudgetStore((state) => state.addTransaction)
  const updateTransactionLocal = useBudgetStore(
    (state) => state.updateTransaction,
  )
  const removeTransactionLocal = useBudgetStore(
    (state) => state.removeTransaction,
  )

  const [isLoading, setIsLoading] = useState(!hydrated)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (hydrated) {
      setIsLoading(false)
      return
    }

    let cancelled = false

    async function loadTransactions() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await apiFetch("/api/budget/transactions")
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? "Failed to load budget transactions")
        }

        if (!cancelled) {
          setTransactions(data.transactions ?? [])
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load budget transactions",
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadTransactions()

    return () => {
      cancelled = true
    }
  }, [hydrated, setTransactions])

  async function addTransaction(transaction: BudgetTransaction) {
    setError(null)

    const response = await apiFetch("/api/budget/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(transaction),
    })
    const data = await response.json()

    if (!response.ok) {
      const message = data.error ?? "Failed to create budget transaction"
      setError(message)
      throw new Error(message)
    }

    addTransactionLocal(data.transaction ?? transaction)
  }

  async function updateTransaction(transaction: BudgetTransaction) {
    setError(null)

    const response = await apiFetch("/api/budget/transactions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(transaction),
    })
    const data = await response.json()

    if (!response.ok) {
      const message = data.error ?? "Failed to update budget transaction"
      setError(message)
      throw new Error(message)
    }

    updateTransactionLocal(data.transaction ?? transaction)
  }

  async function deleteTransaction(transactionId: string) {
    setError(null)

    const previous = transactions.find(
      (transaction) => transaction.id === transactionId,
    )
    removeTransactionLocal(transactionId)

    try {
      const response = await apiFetch("/api/budget/transactions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to delete budget transaction")
      }
    } catch (deleteError) {
      if (previous) {
        addTransactionLocal(previous)
      }

      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete budget transaction"
      setError(message)
      throw deleteError
    }
  }

  return {
    transactions,
    budget: calculateBudgetFromTransactions(transactions),
    isLoading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  }
}
