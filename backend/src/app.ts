
import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth/auth.routes";
import profileRoutes from "./routes/auth/profile.routes";
import imageRoutes from "./routes/images/image.routes";
import storageRoutes from "./routes/storage/storage.routes";
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors());

// JSON request handling
app.use(express.json());

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Pixora API is running successfully!",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Protected profile routes
app.use("/api/profile", profileRoutes);

// Protected image management routes
app.use("/api/images", imageRoutes);
app.use("/api/storage", storageRoutes);
export default app;
