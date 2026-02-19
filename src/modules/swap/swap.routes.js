import express from "express";
import { createSwapRequest, updateSwapStatus } from "./swap.controller.js"; // Sibling import
import { protect } from "../../middlewares/auth.middleware.js"; // Up two levels
import { validateSwapRequest } from "../../middlewares/validation.middleware.js"; // Up two levels

const router = express.Router();

// Apply protection to all routes in this module
router.use(protect); 

/**
 * @route   POST /api/swaps
 * @desc    Propose a new skill exchange
 */
router.post("/", validateSwapRequest, createSwapRequest);

/**
 * @route   PATCH /api/swaps/:swapId
 * @desc    Accept or Decline a pending request
 */
router.patch("/:swapId", updateSwapStatus);

export default router;