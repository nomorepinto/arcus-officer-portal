import { DeleteCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb"

import type { BudgetTransaction } from "@/lib/budget-data"
import { docClient, getTableName } from "@/lib/dynamodb"

const BUDGET_PK = "BUDGET"

type BudgetTransactionItem = BudgetTransaction & {
  PK: string
  SK: string
}

function toTransaction(item: Record<string, unknown>): BudgetTransaction {
  return {
    id: String(item.id ?? item.SK),
    date: String(item.date),
    description: String(item.description),
    category: String(item.category),
    amount: Number(item.amount),
    type: item.type as BudgetTransaction["type"],
  }
}

export async function listBudgetTransactions(): Promise<BudgetTransaction[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: getTableName(),
      KeyConditionExpression: "PK = :pk",
      ExpressionAttributeValues: {
        ":pk": BUDGET_PK,
      },
    }),
  )

  return (result.Items ?? []).map((item) => toTransaction(item))
}

export async function putBudgetTransaction(
  transaction: BudgetTransaction,
): Promise<BudgetTransaction> {
  const item: BudgetTransactionItem = {
    PK: BUDGET_PK,
    SK: transaction.id,
    ...transaction,
  }

  await docClient.send(
    new PutCommand({
      TableName: getTableName(),
      Item: item,
    }),
  )

  return transaction
}

export async function deleteBudgetTransaction(
  transactionId: string,
): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: getTableName(),
      Key: {
        PK: BUDGET_PK,
        SK: transactionId,
      },
    }),
  )
}
