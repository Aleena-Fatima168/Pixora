
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { env } from "./env";

export const dynamoDBClient = new DynamoDBClient({
  region: env.AWS_REGION,
});
