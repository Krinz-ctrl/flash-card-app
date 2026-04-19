import { Router } from "express";
import {
  getGeminiTest,
  getHealth,
  getTest,
  postGenerate,
} from "../controllers/flashcardController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(getHealth));
router.get("/test", asyncHandler(getTest));
router.get("/test-gemini", asyncHandler(getGeminiTest));
router.post("/generate", asyncHandler(postGenerate));

export default router;
