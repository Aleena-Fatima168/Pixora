
import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware";

import {
  uploadImage,
  getImages,
  getSingleImage,
  removeImage,
} from "../../controllers/images/image.controller";

const router = Router();

// All image routes require authentication
router.use(authenticate);

// Create image
router.post("/", uploadImage);

// Get all images
router.get("/", getImages);

// Get single image
router.get("/:id", getSingleImage);

// Delete image
router.delete("/:id", removeImage);

export default router;
