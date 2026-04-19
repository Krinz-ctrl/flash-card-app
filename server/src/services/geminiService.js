import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
import {
  getCachedFlashcards,
  setCachedFlashcards,
} from "../utils/cache.js";
import {
  extractGeminiText,
  parseGeminiFlashcards,
} from "../utils/parseGeminiResponse.js";

const FLASHCARD_COUNT = 3;
const MODEL_NAME = "gemini-2.0-flash";

const geminiClient = new GoogleGenerativeAI(env.geminiApiKey);

function getModel() {
  return geminiClient.getGenerativeModel({ model: MODEL_NAME });
}

export async function testGeminiConnection() {
  const model = getModel();
  const result = await model.generateContent("Reply only: hello");
  const text = extractGeminiText(result);

  if (!text) {
    const error = new Error("Gemini returned an empty response");
    error.status = 502;
    throw error;
  }

  return text;
}

export async function generateFlashcards(topic) {
  const cachedCards = getCachedFlashcards(topic);

  if (cachedCards) {
    return {
      topic,
      cards: cachedCards,
      cached: true,
    };
  }

  const model = getModel();
  const prompt = `
Create exactly ${FLASHCARD_COUNT} flashcards about "${topic}".

Return only valid JSON as an array.
Each object must follow this shape:
{ "question": "string", "answer": "string" }

Rules:
- Stay strictly relevant to the topic
- Make each question useful for study
- Keep each answer under 20 words
- No markdown
- No extra text
`.trim();

  try {
    const result = await model.generateContent(prompt);
    const rawText = extractGeminiText(result);

    if (!rawText) {
      const error = new Error("Gemini returned an empty response");
      error.status = 502;
      throw error;
    }

    console.log("[gemini] Raw flashcard response:", rawText);

    const cards = parseGeminiFlashcards(rawText, FLASHCARD_COUNT);

    setCachedFlashcards(topic, cards);

    return {
      topic,
      cards,
      cached: false,
    };
  } catch (error) {
    const status = error?.status || error?.statusCode || error?.code;
    const message = error?.message || "Failed to generate flashcards";

    if (status === 429 || message.toLowerCase().includes("quota")) {
      const quotaError = new Error(
        "Gemini quota exceeded or rate limited. Please try again later.",
      );
      quotaError.status = 429;
      throw quotaError;
    }

    if (status === 401 || status === 403) {
      const authError = new Error("Gemini API key is invalid or unauthorized.");
      authError.status = 502;
      throw authError;
    }

    if (error?.status) {
      throw error;
    }

    const serviceError = new Error(message);
    serviceError.status = 502;
    throw serviceError;
  }
}
