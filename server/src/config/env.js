import dotenv from "dotenv";

dotenv.config();

function readRequiredEnv(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function parsePort(value) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return 5050;
  }

  return parsed;
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV?.trim() || "development",
  port: parsePort(process.env.PORT),
  geminiApiKey: readRequiredEnv("GEMINI_API_KEY"),
  cacheTtlMs: 15 * 60 * 1000,
});
