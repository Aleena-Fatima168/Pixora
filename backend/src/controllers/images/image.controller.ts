
import { Request, Response } from "express";

import {
  createImage,
  getUserImages,
  getImageById,
  deleteImage,
} from "../../services/images/image.service";

import {
  verifyS3Object,
  deleteS3Object,
} from "../../services/storage/s3.service";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Save uploaded image metadata
export const uploadImage = async (
  req: Request,
  res: Response
) => {
  try {
    const { fileName, s3Key } = req.body;

    if (
      typeof fileName !== "string" ||
      !fileName.trim() ||
      typeof s3Key !== "string" ||
      !s3Key.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "File name and S3 key are required",
      });
    }

    const userId = req.userId!;

    // Ensure users can only save objects in their own S3 folder
    if (!s3Key.startsWith(`users/${userId}/`)) {
      return res.status(403).json({
        success: false,
        message: "Invalid S3 object key",
      });
    }

    // Confirm that the object actually exists in S3
    const s3Object = await verifyS3Object(s3Key);

    if (
      !s3Object.contentType ||
      !allowedImageTypes.includes(s3Object.contentType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid image content type",
      });
    }

    if (
      !s3Object.fileSize ||
      s3Object.fileSize > MAX_FILE_SIZE
    ) {
      return res.status(400).json({
        success: false,
        message: "Image must be smaller than 10 MB",
      });
    }

    const image = await createImage(
      userId,
      fileName.trim(),
      s3Key,
      s3Object.contentType,
      s3Object.fileSize
    );

    return res.status(201).json({
      success: true,
      message: "Image uploaded and metadata saved successfully",
      data: image,
    });
  } catch (error) {
    console.error("Create image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save image metadata",
    });
  }
};

// Get all images
export const getImages = async (
  req: Request,
  res: Response
) => {
  try {
    const images = await getUserImages(req.userId!);

    return res.status(200).json({
      success: true,
      message: "Images fetched successfully",
      data: images,
    });
  } catch (error) {
    console.error("Get images error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch images",
    });
  }
};

// Get single image
export const getSingleImage = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID",
      });
    }

    const image = await getImageById(id, req.userId!);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Image fetched successfully",
      data: image,
    });
  } catch (error) {
    console.error("Get single image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch image",
    });
  }
};

// Delete image from S3 and DynamoDB
export const removeImage = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid image ID",
      });
    }

    const image = await getImageById(id, req.userId!);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    // Delete the actual S3 object first
    await deleteS3Object(image.s3Key);

    // Delete metadata from DynamoDB
    await deleteImage(id, req.userId!);

    return res.status(200).json({
      success: true,
      message: "Image deleted from S3 and DynamoDB successfully",
    });
  } catch (error) {
    console.error("Delete image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete image",
    });
  }
};
