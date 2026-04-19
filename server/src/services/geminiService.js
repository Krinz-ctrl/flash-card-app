import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env.js";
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
  const result = await model.generateContent("Reply with only hello");
  const text = extractGeminiText(result);

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

export async function generateFlashcards(topic) {
  const model = getModel();
  const prompt = `
Create exactly ${FLASHCARD_COUNT} flashcards about "${topic}".

Return only valid JSON as an array.
Each object must follow this shape:
{ "question": "string", "answer": "string" }

Rules:
- Stay strictly relevant to the topic
- Make each question useful for studying
- Keep each answer under 20 words
- Do not include markdown
- Do not include commentary before or after the JSON
`.trim();

  const result = await model.generateContent(prompt);
  const rawText = extractGeminiText(result);

  console.log("[gemini] Raw flashcard response:", rawText);

  return parseGeminiFlashcards(rawText, FLASHCARD_COUNT);
}
