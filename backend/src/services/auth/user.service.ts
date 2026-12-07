
import { randomUUID } from "crypto";
import {
  GetCommand,
  PutCommand,
  QueryCommand,
  DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";

import { dynamoDBClient } from "../../config/dynamodb.client";
import { env } from "../../config/env";

const dynamoDB = DynamoDBDocumentClient.from(dynamoDBClient);

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export const createUser = async (
  name: string,
  email: string,
  passwordHash: string
): Promise<User> => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await dynamoDB.send(
    new QueryCommand({
      TableName: env.DYNAMODB_USERS_TABLE,
      IndexName: "email-index",
      KeyConditionExpression: "email = :email",
      ExpressionAttributeValues: {
        ":email": normalizedEmail,
      },
      Limit: 1,
    })
  );

  if (existingUser.Items && existingUser.Items.length > 0) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const newUser: User = {
    id: randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await dynamoDB.send(
    new PutCommand({
      TableName: env.DYNAMODB_USERS_TABLE,
      Item: {
        userId: newUser.id,
        name: newUser.name,
        email: newUser.email,
        passwordHash: newUser.passwordHash,
        createdAt: newUser.createdAt,
      },
    })
  );

  return newUser;
};

export const findUserByEmail = async (
  email: string
): Promise<User | null> => {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await dynamoDB.send(
    new QueryCommand({
      TableName: env.DYNAMODB_USERS_TABLE,
      IndexName: "email-index",
      KeyConditionExpression: "email = :email",
      ExpressionAttributeValues: {
        ":email": normalizedEmail,
      },
      Limit: 1,
    })
  );

  if (!result.Items || result.Items.length === 0) {
    return null;
  }

  const item = result.Items[0];

  return {
    id: item.userId,
    name: item.name,
    email: item.email,
    passwordHash: item.passwordHash,
    createdAt: item.createdAt,
  };
};
