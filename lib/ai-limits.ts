// lib/ai-limits.ts
// Limits for the Ask AI assistant, shared by the chat panel and the server.
// They keep each conversation short so nobody can run up the Gemini bill.

/** Questions allowed in one chat before it asks for a fresh one. */
export const MAX_QUESTIONS = 10;
/** Characters allowed in one question. */
export const MAX_QUESTION_CHARS = 600;
/** Characters of past conversation the server accepts in one request. */
export const MAX_HISTORY_CHARS = 12000;
