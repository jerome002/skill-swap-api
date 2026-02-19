import express from "express";
import { getSuggestedMatches } from "./ai.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// This route analyzes the user's profile to suggest partners
router.get("/suggestions", protect, getSuggestedMatches);

export default router;