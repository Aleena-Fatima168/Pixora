
import { randomUUID } from "crypto";
import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { s3Client } from "../../config/s3.client";
import { env } from "../../config/env";

const getBucketName = (): string => {
  if (!env.S3_BUCKET_NAME) {
    throw new Error("S3_BUCKET_NAME is not configured");
  }

  return env.S3_BUCKET_NAME;
};

// Generate upload URL
export const generateUploadUrl = async (
  userId: string,
  fileName: string,
  contentType: string
) => {
  const safeFileName = fileName
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, "_");

  const key = `users/${userId}/${randomUUID()}-${safeFileName}`;

  const command = new PutObjectCommand({
    Bucket: getBucketName(),
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: 300,
  });

  return {
    uploadUrl,
    key,
    expiresIn: 300,
  };
};

// Verify that image exists in S3
export const verifyS3Object = async (key: string) => {
  const result = await s3Client.send(
    new HeadObjectCommand({
      Bucket: getBucketName(),
      Key: key,
    })
  );

  return {
    contentType: result.ContentType,
    fileSize: result.ContentLength,
  };
};

// Generate temporary image viewing URL
export const generateViewUrl = async (key: string) => {
  const command = new GetObjectCommand({
    Bucket: getBucketName(),
    Key: key,
  });

  return getSignedUrl(s3Client, command, {
    expiresIn: 300,
  });
};

// Delete actual image from S3
export const deleteS3Object = async (key: string) => {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: getBucketName(),
      Key: key,
    })
  );
};
