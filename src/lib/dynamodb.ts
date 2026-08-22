import { DynamoDBClient } from "@aws-sdk/client-dynamodb"
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb"

const region = process.env.PRIVATE_AWS_REGION
const accessKeyId = process.env.PRIVATE_AWS_ACCESS_KEY_ID
const secretAccessKey = process.env.PRIVATE_AWS_SECRET_ACCESS_KEY
const tableName = process.env.PRIVATE_DYNAMODB_TABLE_NAME

if (!region) {
  console.warn("PRIVATE_AWS_REGION is not set")
}

if (!tableName) {
  console.warn("PRIVATE_DYNAMODB_TABLE_NAME is not set")
}

const client = new DynamoDBClient({
  region,
  ...(accessKeyId && secretAccessKey
    ? {
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      }
    : {}),
})

export const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
})

export function getTableName() {
  if (!process.env.PRIVATE_DYNAMODB_TABLE_NAME) {
    throw new Error("PRIVATE_DYNAMODB_TABLE_NAME is not set")
  }

  return process.env.PRIVATE_DYNAMODB_TABLE_NAME
}
