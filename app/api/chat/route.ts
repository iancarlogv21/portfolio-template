// app/api/chat/route.ts
// Streams answers from Gemini, grounded in data/assistant-context.ts.
// The API key stays on the server (GEMINI_API_KEY in .env.local / Vercel env).

import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { SYSTEM_PROMPT } from "@/data/assistant-context";
import { aiModerationMessage, moderate } from "@/lib/moderation";
import { MAX_HISTORY_CHARS, MAX_QUESTIONS, MAX_QUESTION_CHARS } from "@/lib/ai-limits";

export const runtime = "nodejs";

// Tried in order; falls through when a model is overloaded or unavailable.
const MODELS = [
  // Flash-Lite answers in ~1s and is plenty for short, grounded answers.
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
];
const MAX_MESSAGES = 8; // recent messages kept as context (older ones are dropped to save tokens)

type ChatMessage = { role: "user" | "assistant"; content: string };

// Best-effort in-memory rate limit (per server instance): 20 requests / 10 min per IP.
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 20;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

function isValidMessages(value: unknown): value is ChatMessage[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string"
    )
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "The assistant is not configured yet." },
      { status: 503 }
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return Response.json(
      { error: "Too many messages. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const messages = (body as { messages?: unknown })?.messages;
  if (!isValidMessages(messages)) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const last = messages[messages.length - 1];
  if (last.role !== "user" || !last.content.trim()) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (last.content.length > MAX_QUESTION_CHARS) {
    return Response.json(
      { error: `Please keep questions under ${MAX_QUESTION_CHARS} characters.` },
      { status: 400 }
    );
  }
  // One chat holds a limited number of questions, and the history sent along stays small,
  // so a single visitor can't run up the bill with endless or padded conversations
  if (messages.filter((m) => m.role === "user").length > MAX_QUESTIONS) {
    return Response.json(
      { error: "This chat is full. Start a new chat to keep asking." },
      { status: 400 }
    );
  }
  const recent = messages.slice(-MAX_MESSAGES);
  if (recent.reduce((n, m) => n + m.content.length, 0) > MAX_HISTORY_CHARS) {
    return Response.json(
      { error: "This chat is too long. Start a new chat to keep asking." },
      { status: 400 }
    );
  }

  // Swearing, slurs, sexual words and contact details are refused (the page checks first; this is the real check)
  for (const m of messages) {
    if (m.role !== "user") continue;
    const verdict = moderate(m.content);
    if (!verdict.ok) return Response.json({ error: aiModerationMessage[verdict.reason] }, { status: 400 });
  }

  const contents = recent.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content.slice(0, 2000) }],
  }));

  const ai = new GoogleGenAI({ apiKey });

  let stream: Awaited<ReturnType<typeof ai.models.generateContentStream>> | null =
    null;
  for (const model of MODELS) {
    try {
      stream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.3,
          // Answers are 2–5 sentences; this caps runaway replies
          maxOutputTokens: 400,
          // Short, grounded answers don't need hidden "thinking" tokens
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          // Fail fast so the next model can take over
          httpOptions: { timeout: 10000, retryOptions: { attempts: 1 } },
        },
      });
      break;
    } catch (error) {
      const status = (error as { status?: number }).status;
      console.error(`[chat] ${model} failed (${status ?? "unknown"})`);
    }
  }

  if (!stream) {
    return Response.json(
      { error: "The assistant is busy right now. Please try again in a moment." },
      { status: 502 }
    );
  }

  const source = stream;
  const encoder = new TextEncoder();
  const responseStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of source) {
          const text = chunk.text;
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (error) {
        console.error("[chat] stream error", error);
        controller.enqueue(
          encoder.encode("\n\nSorry, something went wrong. Please try again.")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(responseStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
