
import { randomUUID } from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { s3Client } from "../../config/s3.client";
import { env } from "../../config/env";

export const generateUploadUrl = async (
  userId: string,
  fileName: string,
  contentType: string
) => {
  if (!env.S3_BUCKET_NAME) {
    throw new Error("S3_BUCKET_NAME is not configured");
  }

  const safeFileName = fileName
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, "_");

  const key = `users/${userId}/${randomUUID()}-${safeFileName}`;

  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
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
