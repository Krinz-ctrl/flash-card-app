import {
  generateFlashcards,
  testGeminiConnection,
} from "../services/geminiService.js";

const MIN_TOPIC_LENGTH = 3;
const MAX_TOPIC_LENGTH = 80;
const LETTER_REGEX = /[a-zA-Z]/;

function validateTopic(topic) {
  if (typeof topic !== "string") {
    const error = new Error("Topic must be a string.");
    error.status = 400;
    throw error;
  }

  const trimmedTopic = topic.trim();

  if (trimmedTopic.length < MIN_TOPIC_LENGTH) {
    const error = new Error(
      `Topic must be at least ${MIN_TOPIC_LENGTH} characters long.`,
    );
    error.status = 400;
    throw error;
  }

  if (trimmedTopic.length > MAX_TOPIC_LENGTH) {
    const error = new Error(
      `Topic must be ${MAX_TOPIC_LENGTH} characters or fewer.`,
    );
    error.status = 400;
    throw error;
  }

  if (!LETTER_REGEX.test(trimmedTopic)) {
    const error = new Error("Topic must contain letters.");
    error.status = 400;
    throw error;
  }

  const lettersOnly = trimmedTopic.replace(/[^a-zA-Z]/g, "");

  if (lettersOnly.length < 2) {
    const error = new Error("Topic is not valid. Please enter a real topic.");
    error.status = 400;
    throw error;
  }

  return trimmedTopic;
}

export async function getHealth(req, res) {
  res.json({
    success: true,
    message: "Flashcard API is healthy",
  });
}

export async function getTest(req, res) {
  res.json({
    success: true,
    message: "Backend is working",
    timestamp: new Date().toISOString(),
  });
}

export async function getGeminiTest(req, res) {
  const text = await testGeminiConnection();

  console.log("[gemini-test] Response:", text);

  res.json({
    success: true,
    text,
  });
}

export async function postGenerate(req, res) {
  const topic = validateTopic(req.body?.topic);
  const result = await generateFlashcards(topic);

  res.json({
    success: true,
    topic: result.topic,
    cards: result.cards,
    cached: result.cached,
  });
}
