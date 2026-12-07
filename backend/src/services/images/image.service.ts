
import { randomUUID } from "crypto";
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
  GetCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";

import { dynamoDBClient } from "../../config/dynamodb.client";
import { env } from "../../config/env";
import { generateViewUrl } from "../storage/s3.service";

const dynamoDB = DynamoDBDocumentClient.from(dynamoDBClient);

export interface Image {
  id: string;
  userId: string;
  fileName: string;
  s3Key: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

const formatImage = async (item: Record<string, any>): Promise<Image & { fileUrl: string }> => {
  return {
    id: item.imageId,
    userId: item.userId,
    fileName: item.fileName,
    s3Key: item.s3Key,
    contentType: item.contentType,
    fileSize: item.fileSize,
    createdAt: item.createdAt,
    fileUrl: await generateViewUrl(item.s3Key),
  };
};

// Save image metadata in DynamoDB
export const createImage = async (
  userId: string,
  fileName: string,
  s3Key: string,
  contentType: string,
  fileSize: number
): Promise<Image> => {
  const newImage: Image = {
    id: randomUUID(),
    userId,
    fileName: fileName.trim(),
    s3Key,
    contentType,
    fileSize,
    createdAt: new Date().toISOString(),
  };

  await dynamoDB.send(
    new PutCommand({
      TableName: env.DYNAMODB_IMAGES_TABLE,
      Item: {
        userId: newImage.userId,
        imageId: newImage.id,
        fileName: newImage.fileName,
        s3Key: newImage.s3Key,
        contentType: newImage.contentType,
        fileSize: newImage.fileSize,
        createdAt: newImage.createdAt,
      },
    })
  );

  return newImage;
};

// Get all images for logged-in user
export const getUserImages = async (
  userId: string
): Promise<Array<Image & { fileUrl: string }>> => {
  const result = await dynamoDB.send(
    new QueryCommand({
      TableName: env.DYNAMODB_IMAGES_TABLE,
      KeyConditionExpression: "userId = :userId",
      ExpressionAttributeValues: {
        ":userId": userId,
      },
    })
  );

  return Promise.all(
    (result.Items ?? []).map((item) => formatImage(item))
  );
};

// Get single image
export const getImageById = async (
  imageId: string,
  userId: string
): Promise<(Image & { fileUrl: string }) | null> => {
  const result = await dynamoDB.send(
    new GetCommand({
      TableName: env.DYNAMODB_IMAGES_TABLE,
      Key: {
        userId,
        imageId,
      },
    })
  );

  if (!result.Item) {
    return null;
  }

  return formatImage(result.Item);
};

// Delete image metadata
export const deleteImage = async (
  imageId: string,
  userId: string
): Promise<{ found: boolean; s3Key?: string }> => {
  const result = await dynamoDB.send(
    new GetCommand({
      TableName: env.DYNAMODB_IMAGES_TABLE,
      Key: {
        userId,
        imageId,
      },
    })
  );

  if (!result.Item) {
    return { found: false };
  }

  await dynamoDB.send(
    new DeleteCommand({
      TableName: env.DYNAMODB_IMAGES_TABLE,
      Key: {
        userId,
        imageId,
      },
    })
  );

  return {
    found: true,
    s3Key: result.Item.s3Key,
  };
};
