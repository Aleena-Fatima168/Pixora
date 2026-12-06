
import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { createUploadUrl } from "../../controllers/storage/storage.controller";

const router = Router();

router.use(authenticate);

router.post("/upload-url", createUploadUrl);

export default router;
