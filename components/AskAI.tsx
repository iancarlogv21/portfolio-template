// components/AskAI.tsx
"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimationControls } from "framer-motion";
import { ArrowUp, MessageSquarePlus, RotateCcw, ShieldAlert, Sparkles, Square, X } from "lucide-react";
import { MAX_QUESTIONS, MAX_QUESTION_CHARS } from "@/lib/ai-limits";
import { aiModerationMessage, moderate } from "@/lib/moderation";
import { site } from "@/data/site";
import { emailLink } from "@/utils/emailLink";
type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  `What's ${site.firstName}'s tech stack?`,
  "What projects have they built?",
  "What certifications do they have?",
  "How can I get in touch?",
];

const GREETING: Message = {
  role: "assistant",
  content:
    `Hi! I'm ${site.firstName}'s AI assistant, trained on their projects, tech stack, and background. Ask me anything about their work!`,
};

/** Turns bare URLs and emails into links; everything else stays plain text. */
function Linkify({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (/^https?:\/\//.test(part)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all underline underline-offset-2 hover:opacity-70"
            >
              {part.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
          );
        }
        if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(part)) {
          return (
            <a
              key={i}
              {...(part === site.email ? emailLink() : { href: `mailto:${part}` })}
              className="underline underline-offset-2 hover:opacity-70"
            >
              {part}
            </a>
          );
        }
        return <Fragment key={i}>{part.replace(/\*\*/g, "")}</Fragment>;
      })}
    </>
  );
}

export default function AskAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Why a question wasn't sent (bad words or contact details), shown above the box
  const [notice, setNotice] = useState<string | null>(null);
  const composer = useAnimationControls();

  // Keep the newest message in view
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, isOpen]);

  // Focus input on open, close on Escape
  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || isLoading || chatFull) return;
    // Same filter as the community chat (and the server), so the note shows right away
    const verdict = moderate(question);
    if (!verdict.ok) {
      setNotice(aiModerationMessage[verdict.reason]);
      composer.start({ x: [0, -7, 7, -5, 5, -2, 0], transition: { duration: 0.42 } }); // a small "no" shake
      return;
    }
    setNotice(null);

    const history: Message[] = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const updateLast = (content: string) =>
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { role: "assistant", content };
        return next;
      });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Skip the canned greeting; the server only needs the real conversation.
        body: JSON.stringify({ messages: history.slice(1) }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        updateLast(data?.error ?? "Sorry, something went wrong. Please try again.");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        updateLast(answer);
      }
      if (!answer.trim()) updateLast("Sorry, I couldn't come up with an answer. Please try again.");
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          return last.content ? prev : prev.slice(0, -1);
        });
      } else {
        updateLast("Connection problem. Please check your internet and try again.");
      }
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([GREETING]);
    setInput("");
    setNotice(null);
  }

  const showSuggestions = messages.length === 1 && !isLoading;
  // Each chat holds a set number of questions; then it offers a fresh one
  const asked = messages.filter((m) => m.role === "user").length;
  const left = MAX_QUESTIONS - asked;
  const chatFull = left <= 0;

  return (
    <MotionConfig reducedMotion="user">
      {/* Launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-haspopup="dialog"
            aria-label={`Open Ask ${site.firstName}'s AI chat`}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="ask-button group fixed bottom-5 right-5 z-99999 flex cursor-pointer items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 py-2.5 pl-3 pr-4 font-mono text-xs text-white shadow-xl shadow-black/20 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-900 md:bottom-8 md:right-8"
          >
            <span className="relative flex h-5 w-5 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-white/30 [animation-duration:2.5s] [animation-iteration-count:3] motion-safe:animate-ping motion-reduce:hidden dark:bg-zinc-900/20" />
              <Sparkles aria-hidden="true" className="h-4 w-4 transition-transform group-hover:rotate-12" />
            </span>
            <span className="max-md:hidden">Ask {site.firstName}&apos;s AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label={`Ask ${site.firstName}'s AI`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 bottom-3 z-99999 flex h-[min(600px,calc(100dvh-1.5rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-2xl shadow-black/15 dark:border-zinc-800/80 dark:bg-zinc-950 sm:inset-x-auto sm:right-5 sm:w-[380px] md:bottom-8 md:right-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-zinc-200/80 px-4 py-3 dark:border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                  <Sparkles aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold leading-tight text-zinc-900 dark:text-zinc-100">
                    Ask {site.firstName}&apos;s AI
                  </p>
                  <p className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                    Answers from {site.firstName}&apos;s portfolio data
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={
                      "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed " +
                      (m.role === "user"
                        ? "rounded-br-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                        : "rounded-bl-md border border-zinc-200/80 bg-white/80 text-zinc-700 dark:border-zinc-800/80 dark:bg-zinc-900/80 dark:text-zinc-300")
                    }
                  >
                    {m.content ? (
                      <Linkify text={m.content} />
                    ) : (
                      <span className="flex items-center gap-1 py-1" aria-label="Thinking">
                        {[0, 1, 2].map((d) => (
                          <span
                            key={d}
                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400"
                            style={{ animationDelay: `${d * 0.15}s` }}
                          />
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              <AnimatePresence>
                {chatFull && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                    className="mx-auto mt-2 max-w-[17rem] rounded-2xl border border-zinc-200/80 bg-white/90 px-4 py-4 text-center shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/90"
                  >
                    <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                      <MessageSquarePlus aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <p className="mt-2.5 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">This chat is full</p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      Start a fresh one to keep asking. Short chats keep the answers quick and accurate.
                    </p>
                    <button
                      type="button"
                      onClick={reset}
                      className="mt-3.5 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      Start new chat
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {showSuggestions && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="cursor-pointer rounded-full border border-zinc-200 bg-white/70 px-3 py-1.5 text-left text-xs text-zinc-700 transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={onSubmit}
              className="border-t border-zinc-200/80 p-3 dark:border-zinc-800/80"
            >
              <AnimatePresence>
                {notice && (
                  <motion.div
                    role="alert"
                    initial={{ opacity: 0, y: 6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: 6, height: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mb-2 flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                      <ShieldAlert aria-hidden="true" className="mt-px h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" />
                      <p className="text-[13px] leading-snug text-zinc-700 dark:text-zinc-300">{notice}</p>
                      <button
                        type="button"
                        onClick={() => setNotice(null)}
                        aria-label="Dismiss"
                        className="-mr-1 ml-auto shrink-0 cursor-pointer rounded-md p-0.5 text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 dark:text-zinc-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div
                animate={composer}
                className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white/80 py-1 pl-3 pr-1 transition-colors focus-within:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/80 dark:focus-within:border-zinc-600">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (notice) setNotice(null); // the note goes away once they edit the question
                  }}
                  placeholder={chatFull ? "Start a new chat to ask more" : `Ask about ${site.firstName}'s work...`}
                  disabled={chatFull && !isLoading}
                  maxLength={MAX_QUESTION_CHARS}
                  aria-label="Your question"
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 sm:text-sm"
                />
                {isLoading ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    aria-label="Stop answering"
                    className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <Square aria-hidden="true" className="h-3 w-3 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim() || chatFull}
                    aria-label="Send"
                    className="relative after:absolute after:-inset-1.5 after:content-[''] flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-zinc-900 text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-30 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <ArrowUp aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </motion.div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={left > 0 && left <= 3 ? `left-${left}` : chatFull ? "full" : "note"}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2 text-center font-mono text-[9px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  {left > 0 && left <= 3
                    ? `${left} ${left === 1 ? "question" : "questions"} left in this chat`
                    : chatFull
                      ? "Chat full · start a new one above"
                      : "AI can make mistakes"}
                </motion.p>
              </AnimatePresence>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
