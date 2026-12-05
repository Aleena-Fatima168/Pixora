
import { Router, Request, Response } from "express";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

// Protected profile route
router.get(
  "/me",
  authenticate,
  (req: Request, res: Response) => {
    return res.status(200).json({
      success: true,
      message: "Authenticated user profile",
      data: {
        userId: req.userId,
      },
    });
  }
);

export default router;
