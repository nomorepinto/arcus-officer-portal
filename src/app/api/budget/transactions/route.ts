import { NextResponse } from "next/server"

import { requireApiSession } from "@/lib/auth/session"
import type { BudgetTransaction } from "@/lib/budget-data"
import {
  deleteBudgetTransaction,
  listBudgetTransactions,
  putBudgetTransaction,
} from "@/lib/dynamodb-budget"

function isBudgetTransaction(value: unknown): value is BudgetTransaction {
  if (!value || typeof value !== "object") return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.date === "string" &&
    typeof item.description === "string" &&
    typeof item.category === "string" &&
    typeof item.amount === "number" &&
    (item.type === "allocation" ||
      item.type === "expense" ||
      item.type === "adjustment")
  )
}

export async function GET() {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const transactions = await listBudgetTransactions()
    return auth.applyCookies(NextResponse.json({ transactions }))
  } catch (error) {
    console.error("Failed to list budget transactions", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to load budget transactions" },
        { status: 500 },
      ),
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()

    if (!isBudgetTransaction(body)) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid budget transaction" },
          { status: 400 },
        ),
      )
    }

    const transaction = await putBudgetTransaction(body)
    return auth.applyCookies(
      NextResponse.json({ transaction }, { status: 201 }),
    )
  } catch (error) {
    console.error("Failed to create budget transaction", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to create budget transaction" },
        { status: 500 },
      ),
    )
  }
}

export async function PUT(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()

    if (!isBudgetTransaction(body)) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid budget transaction" },
          { status: 400 },
        ),
      )
    }

    const transaction = await putBudgetTransaction(body)
    return auth.applyCookies(NextResponse.json({ transaction }))
  } catch (error) {
    console.error("Failed to update budget transaction", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to update budget transaction" },
        { status: 500 },
      ),
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiSession()
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const transactionId = body?.transactionId

    if (typeof transactionId !== "string" || !transactionId) {
      return auth.applyCookies(
        NextResponse.json(
          { error: "Invalid transaction id" },
          { status: 400 },
        ),
      )
    }

    await deleteBudgetTransaction(transactionId)
    return auth.applyCookies(NextResponse.json({ transactionId }))
  } catch (error) {
    console.error("Failed to delete budget transaction", error)
    return auth.applyCookies(
      NextResponse.json(
        { error: "Failed to delete budget transaction" },
        { status: 500 },
      ),
    )
  }
}
