import { env } from "../config/env.js";

const topicCache = new Map();

export function normalizeTopicKey(topic) {
  return topic.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getCachedFlashcards(topic) {
  const key = normalizeTopicKey(topic);
  const entry = topicCache.get(key);

  if (!entry) {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    topicCache.delete(key);
    return null;
  }

  return entry.value;
}

export function setCachedFlashcards(topic, value) {
  const key = normalizeTopicKey(topic);

  topicCache.set(key, {
    value,
    expiresAt: Date.now() + env.cacheTtlMs,
  });
}
