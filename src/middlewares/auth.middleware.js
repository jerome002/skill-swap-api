import jwt from "jsonwebtoken";
import User from "../modules/user/user.model.js";
import { env } from "../config/env.js";

/**
 * Middleware to protect routes by verifying JWT
 * Attaches the authenticated user to req.user
 */
export const protect = async (req, res, next) => {
  try {
    // 1. Extract token from Bearer header
    const token = req.headers.authorization?.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    // 2. Verify token
    const decoded = jwt.verify(token, env.JWT_SECRET);

    // 3. Find user and attach to request
    // We select("-password") to ensure security throughout the request lifecycle
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User no longer exists." });
    }

    req.user = user;
    next();
  } catch (error) {
    // Distinguish between expired and malformed tokens if needed
    const message = error.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    res.status(401).json({ message });
  }
};