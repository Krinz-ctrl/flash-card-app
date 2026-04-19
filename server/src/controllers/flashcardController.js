import {
  generateFlashcards,
  testGeminiConnection,
} from "../services/geminiService.js";

const MIN_TOPIC_LENGTH = 3;
const MAX_TOPIC_LENGTH = 80;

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
  const cards = await generateFlashcards(topic);

  res.json({
    success: true,
    topic,
    count: cards.length,
    cards,
  });
}
