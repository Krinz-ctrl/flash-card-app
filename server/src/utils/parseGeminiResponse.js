const CODE_BLOCK_REGEX = /```(?:json)?\s*([\s\S]*?)```/i;
const MAX_ANSWER_WORDS = 20;

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function normalizeFlashcard(card) {
  const question = typeof card?.question === "string" ? card.question.trim() : "";
  const answer = typeof card?.answer === "string" ? card.answer.trim() : "";

  if (!question || !answer) {
    return null;
  }

  if (countWords(answer) > MAX_ANSWER_WORDS) {
    return null;
  }

  return { question, answer };
}

export function extractGeminiText(result) {
  const directText = result?.response?.text?.();

  if (typeof directText === "string" && directText.trim()) {
    return directText.trim();
  }

  const parts =
    result?.response?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text)
      .filter((part) => typeof part === "string" && part.trim()) ?? [];

  return parts.join("\n").trim();
}

export function parseGeminiFlashcards(rawText, expectedCount = 3) {
  if (!rawText || typeof rawText !== "string") {
    const error = new Error("Gemini returned an empty response");
    error.status = 502;
    throw error;
  }

  const fencedMatch = rawText.match(CODE_BLOCK_REGEX);
  const candidateText = fencedMatch?.[1]?.trim() || rawText.trim();
  const startIndex = candidateText.indexOf("[");
  const endIndex = candidateText.lastIndexOf("]");

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    const error = new Error("Gemini did not return a valid JSON array");
    error.status = 502;
    throw error;
  }
  let parsed;

  try {
    parsed = JSON.parse(candidateText.slice(startIndex, endIndex + 1));
  } catch {
    const error = new Error("Gemini returned invalid JSON");
    error.status = 502;
    throw error;
  }

  if (!Array.isArray(parsed)) {
    const error = new Error("Gemini response was not an array");
    error.status = 502;
    throw error;
  }

  const flashcards = parsed.map(normalizeFlashcard).filter(Boolean);

  if (flashcards.length !== expectedCount) {
    const error = new Error(
      `Gemini returned ${flashcards.length} valid flashcards; expected ${expectedCount}`,
    );
    error.status = 502;
    throw error;
  }

  return flashcards;
}
