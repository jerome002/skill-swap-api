import express from "express";
import { 
  registerUser, 
  matchUsers, 
  getUserProfile, 
  updateProfile 
} from "./user.controller.js"; // Local import within the module
import { protect } from "../../middlewares/auth.middleware.js"; // Back two levels to middlewares
import { validateRegistration } from "../../middlewares/validation.middleware.js"; // Back two levels

const router = express.Router();

/**
 * --- PUBLIC ROUTES ---
 */
// Validation happens before the controller logic
router.post("/register", validateRegistration, registerUser);

/**
 * --- PROTECTED ROUTES ---
 * The 'protect' middleware verifies the JWT and populates req.user
 */
router.get("/matches", protect, matchUsers);
router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateProfile);

export default router;