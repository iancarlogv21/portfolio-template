// app/owner/OwnerSignIn.tsx
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useAnimationControls } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, KeyRound, LogOut, ShieldAlert } from "lucide-react";
import { site } from "@/data/site";

const ease = [0.16, 1, 0.3, 1] as const;

export default function OwnerSignIn({ signedIn }: { signedIn: boolean }) {
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">(signedIn ? "done" : "idle");
  const [error, setError] = useState<string | null>(null);
  const field = useAnimationControls();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!signedIn) inputRef.current?.focus();
  }, [signedIn]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!key.trim() || state === "busy") return;
    setState("busy");
    setError(null);
    try {
      const res = await fetch("/api/community/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: key.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Couldn't sign in.");
      setKey("");
      setState("done");
      // A short beat on the check mark, then back to the portfolio
      setTimeout(() => router.push("/"), 1100);
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : "Couldn't sign in.");
      field.start({ x: [0, -7, 7, -5, 5, -2, 0], transition: { duration: 0.42 } });
      inputRef.current?.select();
    }
  }

  const done = state === "done";

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-zinc-50 px-5 py-16 text-zinc-900">
        {/* Soft light behind the card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/3 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease }}
          className="relative w-full max-w-sm"
        >
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {site.domain}
          </Link>

          <div className="rounded-3xl border border-zinc-200/80 bg-white/80 p-7 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.18)] backdrop-blur-xl">
            {/* Photo with a status badge */}
            <div className="relative mx-auto h-16 w-16">
              <motion.img
                src={site.photo}
                alt=""
                className="h-16 w-16 rounded-full border border-zinc-200 object-cover grayscale"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease, delay: 0.1 }}
              />
              <motion.span
                key={done ? "done" : "key"}
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.25 }}
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-zinc-900 text-white"
              >
                {done ? <Check className="h-3 w-3" strokeWidth={3} /> : <KeyRound className="h-3 w-3" />}
              </motion.span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div
                  key="in"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease }}
                  className="mt-5 text-center"
                >
                  <h1 className="text-lg font-semibold tracking-tight">You&apos;re signed in</h1>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">
                    You chat as {site.firstName}, with your own photo, on this browser.
                  </p>
                  <div className="mt-6 grid gap-2">
                    <Link
                      href="/"
                      className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-900 text-sm font-medium text-white transition hover:bg-zinc-800"
                    >
                      Go to portfolio
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                    <a
                      href="/api/community/owner?logout"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-200 text-sm text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </a>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease }}
                  className="mt-5"
                >
                  <div className="text-center">
                    <h1 className="text-lg font-semibold tracking-tight">Welcome back, {site.firstName}</h1>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">
                      Enter your owner key to chat as yourself.
                    </p>
                  </div>

                  <motion.label animate={field} className="mt-6 block">
                    <span className="sr-only">Owner key</span>
                    <span className="flex h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/80 pl-3.5 pr-1.5 transition-colors focus-within:border-zinc-400 focus-within:bg-white">
                      <input
                        ref={inputRef}
                        type={show ? "text" : "password"}
                        value={key}
                        onChange={(e) => {
                          setKey(e.target.value);
                          if (error) setError(null);
                        }}
                        autoComplete="current-password"
                        spellCheck={false}
                        placeholder="Owner key"
                        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm [&::-ms-clear]:hidden [&::-ms-reveal]:hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((v) => !v)}
                        aria-label={show ? "Hide key" : "Show key"}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400"
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </span>
                  </motion.label>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        role="alert"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease }}
                        className="overflow-hidden"
                      >
                        <span className="mt-2.5 flex items-center gap-2 text-[13px] text-zinc-600">
                          <ShieldAlert className="h-4 w-4 shrink-0 text-zinc-900" />
                          {error}
                        </span>
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <button
                    type="submit"
                    disabled={!key.trim() || state === "busy"}
                    className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-900 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {state === "busy" ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      "Sign in"
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            Only for the site owner
          </p>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
