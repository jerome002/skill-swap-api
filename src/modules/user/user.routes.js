import express from "express";
import { 
  registerUser, 
  loginUser,
  getUserProfile, 
  updateProfile 
} from "./user.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";
import { validateRegistration } from "../../middlewares/validation.middleware.js";
import { upload } from "../../middlewares/upload.middleware.js";

const router = express.Router();

/**
 * --- PUBLIC ROUTES ---
 */

// Added upload.single("avatar") here so users can sign up with a photo
router.post(
  "/register", 
  upload.single("avatar"), 
  validateRegistration, 
  registerUser
);

router.post("/login", loginUser);

/**
 * --- PROTECTED ROUTES ---
 */
router.get("/profile", protect, getUserProfile);

/**
 * @desc Update profile with optional avatar upload
 */
router.put(
  "/profile", 
  protect, 
  upload.single("avatar"), 
  updateProfile
);

export default router;