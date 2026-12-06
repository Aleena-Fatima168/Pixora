
import { Request, Response } from "express";
import { generateUploadUrl } from "../../services/storage/s3.service";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const createUploadUrl = async (
  req: Request,
  res: Response
) => {
  try {
    const { fileName, contentType } = req.body;

    if (
      typeof fileName !== "string" ||
      !fileName.trim() ||
      typeof contentType !== "string" ||
      !allowedImageTypes.includes(contentType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid file name and image content type are required",
      });
    }

    const result = await generateUploadUrl(
      req.userId!,
      fileName,
      contentType
    );

    return res.status(200).json({
      success: true,
      message: "Upload URL generated successfully",
      data: result,
    });
    } catch (error) {
    console.error("Generate upload URL error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate upload URL",
      details:
        process.env.NODE_ENV === "production"
          ? undefined
          : error instanceof Error
            ? error.message
            : "Unknown error",
    });
  }
};