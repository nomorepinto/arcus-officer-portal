import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb"

const region = process.env.AWS_REGION
const tableName = process.env.DYNAMODB_TABLE_NAME

if (!region) {
  console.warn("AWS_REGION is not set")
}

if (!tableName) {
  console.warn("DYNAMODB_TABLE_NAME is not set")
}

const client = new DynamoDBClient({
  region,
})

export const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
})

export function getTableName() {
  if (!process.env.DYNAMODB_TABLE_NAME) {
    throw new Error("DYNAMODB_TABLE_NAME is not set")
  }

  return process.env.DYNAMODB_TABLE_NAME
}
