import express from "express";
import { createReview } from "./review.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Create review after swap
router.post("/", protect, createReview);

export default router;