
import { Request, Response } from "express";
import {
  hashPassword,
} from "../../services/auth/auth.service";

// Signup Controller
export const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const hashedPassword = await hashPassword(password);

    // Database integration will be added next.
    // Never return the password hash in the API response.
    return res.status(201).json({
      success: true,
      message: "Signup validation successful",
      data: {
        name,
        email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Signup failed",
    });
  }
};

// Login Controller
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Database integration will be added next.
    return res.status(501).json({
      success: false,
      message: "Login database integration is pending",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};
