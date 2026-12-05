
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().default(5000),

  JWT_SECRET: z.string().min(32),

  AWS_REGION: z.string().default("ap-south-1"),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  S3_BUCKET_NAME: z.string().optional(),

  DYNAMODB_USERS_TABLE: z.string().default("PixoraUsers"),
  DYNAMODB_IMAGES_TABLE: z.string().default("PixoraImages"),
});

export const env = envSchema.parse(process.env);
