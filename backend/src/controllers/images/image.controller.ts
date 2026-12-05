
import { Request, Response } from "express";

import {
  createImage,
  getUserImages,
  getImageById,
  deleteImage,
} from "../../services/images/image.service";

// Create Image
export const uploadImage = async (
  req: Request,
  res: Response
) => {
  try {
    const { fileName, fileUrl } = req.body;

    if (
      typeof fileName !== "string" ||
      typeof fileUrl !== "string" ||
      !fileName.trim() ||
      !fileUrl.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "File name and file URL are required",
      });
    }

    const image = await createImage(
      req.userId!,
      fileName.trim(),
      fileUrl.trim()
    );

    return res.status(201).json({
      success: true,
      message: "Image created successfully",
      data: image,
    });
  } catch (error) {
    console.error("Create image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create image",
    });
  }
};

// Get All Images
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

// Get Single Image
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

    const image = await getImageById(
      id,
      req.userId!
    );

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

// Delete Image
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

    const deleted = await deleteImage(
      id,
      req.userId!
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Delete image error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete image",
    });
  }
};
