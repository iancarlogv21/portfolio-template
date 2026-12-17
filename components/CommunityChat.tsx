// components/CommunityChat.tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion, useAnimationControls } from "framer-motion";
import { ArrowDown, ArrowUp, Check, Laptop, MessagesSquare, Pencil, ShieldAlert, Smartphone, X } from "lucide-react";
import { useMediaQuery } from "./ProjectCards";
import { moderate, moderationMessage } from "@/lib/moderation";
import { PresenceChips, PresenceMap } from "./PresenceMap";
import {
  BODY_MAX,
  NICK_MAX,
  NICK_MIN,
  avatarIndex,
  avatarUri,
  cleanNickname,
  getSupabase,
  isOwnerSeed,
  claimsOwner,
  isOwnerBrowser,
  loadProfile,
  loadGuestProfile,
  OWNER_NAME,
  OWNER_PHOTO,
  randomNickname,
  randomSeed,
  saveProfile,
  timeAgo,
  uniqueAvatarIndexes,
  type ChatMessage,
  type Profile,
} from "@/lib/community";

// City-level place from the visitor's IP (never an exact position)
export type Place = { city: string | null; country: string | null; lat: number | null; lng: number | null };
// `look` is the avatar picked for this viewer, unique among everyone online
type Viewer = { key: string; nickname: string; seed: string; look: number; place: Place | null };
type Typist = { nickname: string; seed: string; until: number };

const HISTORY = 60;
const GROUP_GAP_MS = 5 * 60 * 1000;
const ease = [0.22, 1, 0.36, 1] as const;

// Black-and-white person avatar; `look` overrides the seed's default (used for viewers)
function Avatar({ seed, look, size = 28, className = "" }: { seed: string; look?: number; size?: number; className?: string }) {
  if (isOwnerSeed(seed)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={OWNER_PHOTO}
        alt={OWNER_NAME}
        width={size}
        height={size}
        draggable={false}
        className={`shrink-0 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-800 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={avatarUri(look ?? avatarIndex(seed))}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 rounded-full ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: d.getFullYear() === today.getFullYear() ? undefined : "numeric" });
}

/* ---------- live presence ("N viewing now") ---------- */

type PresenceMeta = { nickname: string; seed: string; place?: Place | null; exp?: number; pass?: string };

const PASS_RENEW_MS = 2 * 60 * 1000;

/** What we tell the others about ourselves. The owner needs a pass from the server; without one they're a guest. */
async function presenceMeta(profile: Profile, key: string): Promise<PresenceMeta> {
  if (!isOwnerSeed(profile.seed)) return profile;
  try {
    const res = await fetch("/api/community/owner/presence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    if (res.ok) return { ...profile, ...((await res.json()) as { exp: number; pass: string }) };
  } catch {}
  return loadGuestProfile();
}

function usePresence(profile: Profile | null, place: Place | null) {
  const [viewers, setViewers] = useState<Viewer[]>([]);
  const announceRef = useRef<() => void>(() => {});
  const keyRef = useRef<string>("");
  const meRef = useRef({ profile, place });
  const ready = profile !== null;

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !ready) return;
    if (!keyRef.current) keyRef.current = randomSeed() + randomSeed();
    const myKey = keyRef.current;

    const channel = supabase.channel("portfolio-lobby", {
      config: { presence: { key: myKey } },
    });

    let alive = true;
    let joined = false;
    let turn = 0;
    const announce = async () => {
      const me = meRef.current.profile;
      if (!joined || !me) return;
      const mine = ++turn;
      const meta = await presenceMeta(me, myKey);
      // Signed out (or changed) while asking for the pass: the newer call wins
      if (alive && mine === turn) await channel.track({ ...meta, place: meRef.current.place }).catch(() => {});
    };
    announceRef.current = announce;

    // Owner connections the server has confirmed, and until when (this browser's clock)
    const confirmed = new Map<string, number>();
    const asked = new Set<string>();
    const confirm = async (key: string, { exp, pass }: PresenceMeta) => {
      if (!exp || !pass || asked.has(pass)) return;
      asked.add(pass);
      try {
        const res = await fetch(`/api/community/owner/presence?${new URLSearchParams({ key, exp: String(exp), pass })}`);
        const { left } = (await res.json()) as { left: number };
        if (!alive || !(left > 0)) return;
        confirmed.set(key, Date.now() + left);
        show();
      } catch {
        asked.delete(pass);
      }
    };

    const show = () => {
      const state = channel.presenceState<PresenceMeta>();
      // One entry per person (the same visitor in several tabs counts once),
      // sorted so every visitor's screen hands out the same avatars
      const people = new Map<string, { key: string; nickname: string; seed: string; place: Place | null }>();
      for (const [key, metas] of Object.entries(state)) {
        const meta = metas[0];
        const seed = meta?.seed ?? key;
        if (claimsOwner(seed, meta?.nickname)) {
          if (!isOwnerSeed(seed)) continue; // the owner's name on another avatar
          void confirm(key, meta);
          if ((confirmed.get(key) ?? 0) <= Date.now()) continue; // not proven (yet)
        }
        if (!people.has(seed)) {
          people.set(seed, { key, nickname: isOwnerSeed(seed) ? OWNER_NAME : meta?.nickname ?? "Visitor", seed, place: meta?.place ?? null });
        }
      }
      // The owner comes first, so their photo is never hidden behind the "+N"
      const list = [...people.values()].sort(
        (a, b) => Number(isOwnerSeed(b.seed)) - Number(isOwnerSeed(a.seed)) || a.seed.localeCompare(b.seed)
      );
      const looks = uniqueAvatarIndexes(list.map((p) => p.seed));
      setViewers(list.map((p) => ({ ...p, look: looks.get(p.seed) ?? avatarIndex(p.seed) })));
    };

    channel.on("presence", { event: "sync" }, show).subscribe((status) => {
      joined = status === "SUBSCRIBED";
      if (joined) void announce();
    });

    const renew = setInterval(() => {
      if (meRef.current.profile && isOwnerSeed(meRef.current.profile.seed)) void announce();
    }, PASS_RENEW_MS);
    // Drops an owner entry whose pass ran out
    const sweep = setInterval(() => {
      const before = confirmed.size;
      for (const [key, until] of confirmed) if (until <= Date.now()) confirmed.delete(key);
      if (confirmed.size !== before) show();
    }, 15_000);

    return () => {
      alive = false;
      clearInterval(renew);
      clearInterval(sweep);
      announceRef.current = () => {};
      supabase.removeChannel(channel);
    };
  }, [ready]);

  // Update our presence when nickname/avatar or place changes
  useEffect(() => {
    meRef.current = { profile, place };
    announceRef.current();
  }, [profile, place]);

  return viewers;
}

/* ---------- shared state (one presence connection per visitor) ---------- */

type CommunityState = {
  enabled: boolean;
  viewers: Viewer[];
  count: number;
  open: boolean;
  toggle: () => void;
};

const CommunityContext = createContext<CommunityState>({
  enabled: false,
  viewers: [],
  count: 0,
  open: false,
  toggle: () => {},
});

/** Wrap the page once; the sidebar widget and mobile header button read from it. */
export function CommunityProvider({ children }: { children: ReactNode }) {
  const enabled = useSyncExternalStore(
    () => () => {},
    () => getSupabase() !== null,
    () => false
  );
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const id = requestAnimationFrame(() => setProfile(loadProfile()));
    return () => cancelAnimationFrame(id);
  }, [enabled]);

  // Signed in or out in another tab: follow along by itself, without a refresh
  useEffect(() => {
    if (!enabled) return;
    const recheck = () =>
      setProfile((p) => (p && isOwnerSeed(p.seed) !== isOwnerBrowser() ? loadProfile() : p));
    const timer = setInterval(recheck, 2000);
    window.addEventListener("focus", recheck);
    document.addEventListener("visibilitychange", recheck);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", recheck);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, [enabled]);

  // Our own city-level place, shared with the others for the map
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    fetch("/api/community/where")
      .then((r) => (r.ok ? r.json() : null))
      .then((p: Place | null) => alive && p && setPlace(p))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [enabled]);

  const viewers = usePresence(enabled ? profile : null, place);

  const updateProfile = useCallback((next: Profile) => {
    setProfile(next);
    saveProfile(next);
  }, []);

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const count = Math.max(viewers.length, profile ? 1 : 0);

  const value = useMemo(
    () => ({ enabled, viewers, count, open, toggle }),
    [enabled, viewers, count, open, toggle]
  );

  return (
    <CommunityContext.Provider value={value}>
      {children}
      {enabled && profile && (
        <ChatPanel open={open} onClose={close} profile={profile} onProfileChange={updateProfile} viewers={viewers} me={place} />
      )}
    </CommunityContext.Provider>
  );
}

function RollingCount({ value }: { value: number }) {
  return (
    <span className="relative inline-flex overflow-hidden font-bold text-zinc-900 dark:text-zinc-100">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.3, ease }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Most viewer faces shown side by side before the rest become "+N". */
const MAX_FACES = 3;

/* ---------- sidebar widget ---------- */

export default function CommunitySidebarWidget() {
  const { enabled, viewers, count, open, toggle } = useContext(CommunityContext);
  if (!enabled) return null;
  // Up to three faces; everyone else is counted in a "+N" bubble at the end of the stack
  const shown = viewers.slice(0, MAX_FACES);
  const extra = viewers.length - shown.length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-2.5 px-1">
        {/* Who's here */}
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            <AnimatePresence initial={false}>
              {shown.map((v) => (
                <motion.span
                  key={v.key}
                  title={v.nickname}
                  layout
                  initial={{ opacity: 0, scale: 0.4, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.4 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  className="rounded-full"
                >
                  <Avatar seed={v.seed} look={v.look} size={24} />
                </motion.span>
              ))}
              {extra > 0 && (
                <motion.span
                  key="extra"
                  layout
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.4 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  className="flex h-6 min-w-6 items-center justify-center rounded-full bg-zinc-100 px-1 font-mono text-[9px] font-semibold text-zinc-600 ring-2 ring-white dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-950"
                >
                  +{extra}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="flex items-center gap-1.5 font-mono text-[0.82em] text-zinc-500 md:text-[11px] dark:text-zinc-400">
          <RollingCount value={count} />
          {count === 1 ? "person" : "people"} viewing now
        </p>

        <button
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={`group -mx-2.5 flex w-[calc(100%+1.25rem)] cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 font-mono text-[0.95em] transition-colors md:text-xs ${
            open
              ? "bg-zinc-100/80 font-semibold text-zinc-900 dark:bg-zinc-900/80 dark:text-zinc-100"
              : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/80 dark:hover:text-zinc-100"
          }`}
        >
          <MessagesSquare aria-hidden="true" className="h-[1.1em] w-[1.1em] text-zinc-500 md:h-3.5 md:w-3.5 transition-transform duration-300 group-hover:-rotate-12 dark:text-zinc-400" />
          community chat
        </button>
      </div>
    </MotionConfig>
  );
}

// A face opens its space (18px: its width less the overlap) while it fades and grows in; the reverse as it leaves
const faceMotion = {
  initial: { width: 0, opacity: 0, scale: 0.5 },
  animate: { width: 18, opacity: 1, scale: 1 },
  exit: { width: 0, opacity: 0, scale: 0.5 },
  transition: { duration: 0.5, ease },
};

/** The chat button of the top bar, with the faces of who is here: up to three and a "+N"
 *  (styles in components/home/home.css). */
export function CommunityButton() {
  const { enabled, viewers, count, open, toggle } = useContext(CommunityContext);
  const smallPhone = useMediaQuery("(max-width: 420px)"); // room for two faces and the "+N"
  if (!enabled) return null;
  const shown = viewers.slice(0, smallPhone ? 2 : MAX_FACES);
  const extra = viewers.length - shown.length;
  return (
    <button
      type="button"
      className="who"
      onClick={toggle}
      title={`${count} viewing now, open the community chat`}
      aria-label={`Community chat, ${count} viewing now`}
      aria-haspopup="dialog"
      aria-expanded={open}
    >
      <MotionConfig reducedMotion="user">
        <span className="faces">
          <AnimatePresence>
            {shown.map((v) => (
              <motion.span key={v.key} {...faceMotion}>
                <Avatar seed={v.seed} look={v.look} size={25} />
              </motion.span>
            ))}
            {extra > 0 && (
              <motion.span key="more" {...faceMotion}>
                <span className="more">{extra > 99 ? "99+" : `+${extra}`}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </MotionConfig>
      <MessagesSquare aria-hidden="true" strokeWidth={1.6} />
    </button>
  );
}

/* ---------- chat panel ---------- */

function ChatPanel({
  open,
  onClose,
  profile,
  onProfileChange,
  viewers,
  me,
}: {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  onProfileChange: (p: Profile) => void;
  viewers: Viewer[];
  me: Place | null;
}) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isWide = useMediaQuery("(min-width: 1024px)"); // room for the map beside the chat
  // Phones: the chat fills the screen; keep it above the on-screen keyboard and stop the page behind from scrolling
  const [sheet, setSheet] = useState<{ height: number; bottom: number } | null>(null);
  useEffect(() => {
    if (!open || isDesktop) return;
    const vv = window.visualViewport;
    const fit = () => {
      const viewH = vv?.height ?? window.innerHeight;
      const keyboard = Math.max(0, window.innerHeight - viewH - (vv?.offsetTop ?? 0));
      setSheet({ height: viewH, bottom: keyboard });
    };
    fit();
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      document.body.style.overflow = prevOverflow;
      setSheet(null);
    };
  }, [open, isDesktop]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const composer = useAnimationControls();
  const [editing, setEditing] = useState(false);
  const [nickDraft, setNickDraft] = useState(profile.nickname);
  const [typists, setTypists] = useState<Record<string, Typist>>({});
  const [unseen, setUnseen] = useState(0);
  const [, setTick] = useState(0);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nearBottomRef = useRef(true);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabase>>["channel"]> | null>(null);
  const lastTypingSent = useRef(0);
  const profileRef = useRef(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    setUnseen(0);
  }, []);

  const addMessage = useCallback((m: ChatMessage) => {
    setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m].slice(-HISTORY)));
    // Message arrived → that person is no longer typing
    setTypists((prev) => {
      if (!prev[m.avatar_seed]) return prev;
      const next = { ...prev };
      delete next[m.avatar_seed];
      return next;
    });
  }, []);

  // The browser's back button (or the iPhone back swipe) closes the chat instead of leaving the page.
  // Capture phase + stopImmediatePropagation: the page's own back handler (closes section pages) skips it.
  useEffect(() => {
    if (!open) return;
    window.history.pushState({ ...(window.history.state ?? {}), communityChat: true }, "");
    let closedByBack = false;
    const onPop = (e: PopStateEvent) => {
      e.stopImmediatePropagation();
      closedByBack = true;
      onClose();
    };
    window.addEventListener("popstate", onPop, { capture: true });
    return () => {
      window.removeEventListener("popstate", onPop, { capture: true });
      // Closed with X / Esc: drop the extra history entry we added, without the page reacting to it
      if (!closedByBack && window.history.state?.communityChat) {
        const swallow = (e: PopStateEvent) => e.stopImmediatePropagation();
        window.addEventListener("popstate", swallow, { capture: true, once: true });
        window.history.back();
      }
    };
  }, [open, onClose]);

  // Desktop: the sidebar fades away while the chat is open (globals.css: html.community-open)
  useEffect(() => {
    if (!open || !isDesktop) return;
    const root = document.documentElement;
    root.classList.add("community-open");
    return () => root.classList.remove("community-open");
  }, [open, isDesktop]);

  // Load history, then stream new messages + typing while open
  useEffect(() => {
    if (!open) return;
    const supabase = getSupabase();
    if (!supabase) return;
    let cancelled = false;

    supabase
      .from("chat_messages")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .limit(HISTORY)
      .then(({ data, count }) => {
        if (cancelled) return;
        setMessages(((data as ChatMessage[]) ?? []).reverse());
        setTotal(count ?? 0);
        setLoading(false);
        requestAnimationFrame(() => scrollToBottom(false));
      });

    const channel = supabase
      .channel("community-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (payload) => {
        const m = payload.new as ChatMessage;
        addMessage(m);
        setTotal((t) => (t === null ? t : t + 1));
        if (!nearBottomRef.current && m.avatar_seed !== profileRef.current.seed) setUnseen((n) => n + 1);
      })
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        const p = payload as { seed: string; nickname: string };
        if (!p?.seed || claimsOwner(p.seed, p.nickname) || p.seed === profileRef.current.seed) return;
        setTypists((prev) => ({ ...prev, [p.seed]: { nickname: p.nickname, seed: p.seed, until: Date.now() + 3500 } }));
      })
      .subscribe();
    channelRef.current = channel;

    const clock = setInterval(() => {
      setTick((t) => t + 1);
      setTypists((prev) => {
        const now = Date.now();
        const live = Object.entries(prev).filter(([, t]) => t.until > now);
        return live.length === Object.keys(prev).length ? prev : Object.fromEntries(live);
      });
    }, 1000);

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // Focus the box on desktop only: on phones it pops the keyboard mid-animation and the layout jumps
    const focus = setTimeout(() => {
      if (window.matchMedia("(min-width: 768px)").matches) inputRef.current?.focus();
    }, 350);

    return () => {
      cancelled = true;
      channelRef.current = null;
      supabase.removeChannel(channel);
      clearInterval(clock);
      clearTimeout(focus);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, addMessage, onClose, scrollToBottom]);

  // Follow new messages when already at the bottom
  const typingCount = Object.keys(typists).length;
  useEffect(() => {
    if (nearBottomRef.current) scrollToBottom();
  }, [messages.length, typingCount, scrollToBottom]);

  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (nearBottomRef.current) setUnseen(0);
  };

  const onType = (value: string) => {
    setInput(value.slice(0, BODY_MAX));
    if (error) setError(null); // the note goes away once they edit the message
    const now = Date.now();
    if (value.trim() && channelRef.current && now - lastTypingSent.current > 2500) {
      lastTypingSent.current = now;
      channelRef.current
        .send({ type: "broadcast", event: "typing", payload: { seed: profile.seed, nickname: profile.nickname } })
        .catch(() => {});
    }
  };

  async function send(e: FormEvent) {
    e.preventDefault();
    const body = input.trim();
    if (!body || sending) return;
    // Same filter as the server, so a blocked message gets its note right away
    const verdict = moderate(body);
    if (!verdict.ok) {
      setError(moderationMessage[verdict.reason]);
      composer.start({ x: [0, -7, 7, -5, 5, -2, 0], transition: { duration: 0.42 } }); // a small "no" shake
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: profile.nickname, seed: profile.seed, body }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't send.");
      nearBottomRef.current = true;
      addMessage(json.message as ChatMessage);
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send.");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function saveNick() {
    // Empty or too short → give them a fresh default name
    const cleaned = cleanNickname(nickDraft);
    const allowed = moderate(cleaned).ok && cleaned.toLowerCase() !== OWNER_NAME.toLowerCase();
    if (cleaned.length >= NICK_MIN && !allowed) setError("That nickname isn't allowed. Here's a random one instead.");
    const nickname = cleaned.length >= NICK_MIN && allowed ? cleaned : randomNickname();
    onProfileChange({ ...profile, nickname });
    setNickDraft(nickname);
    setEditing(false);
  }

  // Group consecutive messages from the same person; add day separators
  const rows = useMemo(
    () =>
      messages.map((m, i) => {
        const prev = messages[i - 1];
        const newDay = !prev || new Date(prev.created_at).toDateString() !== new Date(m.created_at).toDateString();
        const startsGroup =
          newDay ||
          !prev ||
          prev.avatar_seed !== m.avatar_seed ||
          prev.nickname !== m.nickname ||
          new Date(m.created_at).getTime() - new Date(prev.created_at).getTime() > GROUP_GAP_MS;
        return { m, newDay, startsGroup, mine: m.avatar_seed === profile.seed, fromEnd: messages.length - i };
      }),
    [messages, profile.seed]
  );

  const typingList = Object.values(typists);

  if (!mounted) return null;

  const panelMotion = isDesktop
    ? {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 16 },
      }
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 12 } };

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <>
            {/* The whole screen (sidebar too) turns into one page with the chat on top; on wide
                screens the map sits on the right. z above the sidebar (z-100001) and section pages (z-99999).
                Fully solid, so nothing from the page behind shows through (a blur would cost every frame). */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={onClose}
              className="fixed inset-0 z-[100002] transform-gpu bg-white will-change-[opacity] md:z-[100004] dark:bg-zinc-950"
            />

            {/* Live map of where everyone is, in the space beside the chat (wide screens only) */}
            {isWide && (
            <motion.div
              key="map"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.5, ease, delay: 0.1 }}
              className="pointer-events-none fixed inset-y-0 left-[calc(max(2rem,8vw)+460px)] right-0 z-[100004] hidden items-center justify-center p-8 lg:flex"
            >
              <div className="pointer-events-auto">
                <PresenceMap people={viewers} messages={messages} me={me} mySeed={profile.seed} />
              </div>
            </motion.div>
            )}

            <motion.section
              key="panel"
              role="dialog"
              aria-label="Community chat"
              {...panelMotion}
              style={!isDesktop && sheet ? { height: sheet.height, bottom: sheet.bottom } : undefined}
              transition={{ duration: 0.35, ease }}
              className="fixed inset-x-0 bottom-0 z-[100003] transform-gpu flex h-[100dvh] bg-white md:bg-transparent dark:bg-zinc-950 md:dark:bg-transparent touch-manipulation flex-col overflow-hidden overscroll-contain md:top-[max(2rem,calc(50%-300px))] md:bottom-[max(2rem,calc(50%-300px))] md:left-[max(2rem,8vw)] md:right-auto md:z-[100005] md:h-auto md:w-[420px]"
            >
              {/* Header */}
              <header className="flex items-center justify-between gap-3 px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))] md:pt-2">
                <div className="min-w-0">
                  <h2 className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">community chat</h2>
                  <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {viewers.length || 1} online · {total === null ? "…" : total.toLocaleString()} messages
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden -space-x-1.5 sm:flex">
                    {viewers.slice(0, MAX_FACES).map((v) => (
                      <span key={v.key} title={v.nickname} className="rounded-full">
                        <Avatar seed={v.seed} look={v.look} size={24} />
                      </span>
                    ))}
                    {viewers.length > MAX_FACES && (
                      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-zinc-100 px-1 font-mono text-[9px] font-semibold text-zinc-600 ring-2 ring-white dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-950">
                        +{viewers.length - MAX_FACES}
                      </span>
                    )}
                  </div>
                  {/* Phones: X (the browser's back button closes it too) */}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close chat"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition active:scale-90 active:bg-zinc-900/5 md:hidden dark:active:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {/* Desktop: no close button, just the way back */}
                  <button
                    type="button"
                    onClick={onClose}
                    className="hidden cursor-pointer items-center gap-1.5 font-mono text-[10px] text-zinc-500 transition-colors hover:text-zinc-900 md:flex dark:hover:text-zinc-100 dark:text-zinc-400"
                  >
                    <kbd className="rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 shadow-[0_1px_0_rgba(0,0,0,0.06)] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                      esc
                    </kbd>
                    to go back
                  </button>
                </div>
              </header>

              {/* Where people are, compact (the big map shows beside the chat on wide screens) */}
              <div className="lg:hidden">
                <PresenceChips people={viewers} messages={messages} me={me} mySeed={profile.seed} />
              </div>

              {/* Messages */}
              <div className="relative min-h-0 flex-1">
                <div
                  ref={listRef}
                  onScroll={onScroll}
                  className="h-full overflow-y-auto px-5 pb-4 [mask-image:linear-gradient(to_bottom,transparent,black_24px)]"
                >
                  {loading ? (
                    <div className="space-y-5 pt-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className={`flex animate-pulse gap-2.5 ${i % 3 === 2 ? "flex-row-reverse" : ""}`}>
                          <span className="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-800" />
                          <span className="h-9 w-2/3 rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
                        </div>
                      ))}
                    </div>
                  ) : rows.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                      <Avatar seed={profile.seed} size={56} />
                      <p className="font-mono text-xs text-zinc-500">It&apos;s quiet here. Be the first to say hi 👋</p>
                    </div>
                  ) : (
                    <div className="pt-4">
                      {rows.map(({ m, newDay, startsGroup, mine, fromEnd }) => {
                        const DeviceIcon = m.device === "mobile" ? Smartphone : Laptop;
                        const place = [m.city, m.country].filter(Boolean).join(", ");
                        return (
                          <div key={m.id}>
                            {newDay && (
                              <div className="my-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                                {dayLabel(m.created_at)}
                                <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                              </div>
                            )}
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ duration: 0.35, ease, delay: fromEnd <= 12 ? (12 - fromEnd) * 0.02 : 0 }}
                              className={`group flex gap-2.5 ${mine ? "flex-row-reverse" : ""} ${startsGroup ? "mt-4" : "mt-1"}`}
                            >
                              <div className="w-7 shrink-0">
                                {startsGroup && !mine && <Avatar seed={m.avatar_seed} size={28} className="mt-5" />}
                              </div>
                              <div className={`flex min-w-0 max-w-[80%] flex-col ${mine ? "items-end" : "items-start"}`}>
                                {startsGroup && (
                                  <p className={`mb-1 flex flex-wrap items-center gap-x-1.5 font-mono text-[10px] text-zinc-500 ${mine ? "justify-end" : ""} dark:text-zinc-400`}>
                                    {isOwnerSeed(m.avatar_seed) ? (
                                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{m.nickname}</span>
                                    ) : (
                                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">{mine ? "you" : m.nickname}</span>
                                    )}
                                    {place && <span>· {place}</span>}
                                    {m.device && <DeviceIcon aria-label={m.device} className="h-2.5 w-2.5" />}
                                    <span>· {timeAgo(m.created_at)}</span>
                                  </p>
                                )}
                                <p
                                  className={`break-words px-3.5 py-2 text-[13px] leading-relaxed ${
                                    mine
                                      ? "rounded-2xl rounded-br-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                                      : "rounded-2xl rounded-bl-md bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                                  }`}
                                >
                                  {m.body}
                                </p>
                              </div>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Typing indicator */}
                  <AnimatePresence>
                    {typingList.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="mt-3 flex items-center gap-2"
                      >
                        <div className="flex -space-x-1.5">
                          {typingList.slice(0, 3).map((t) => (
                            <span key={t.seed} className="rounded-full">
                              <Avatar seed={t.seed} size={20} />
                            </span>
                          ))}
                        </div>
                        <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1.5 dark:bg-zinc-900">
                          {[0, 1, 2].map((i) => (
                            <motion.span
                              key={i}
                              animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                              className="h-1 w-1 rounded-full bg-zinc-500"
                            />
                          ))}
                        </span>
                        <span className="truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {typingList.length === 1 ? `${typingList[0].nickname} is typing` : `${typingList.length} people are typing`}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* New messages pill */}
                <AnimatePresence>
                  {unseen > 0 && (
                    <motion.button
                      type="button"
                      onClick={() => scrollToBottom()}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-3 left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1.5 font-mono text-[10px] text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      <ArrowDown className="h-3 w-3" />
                      {unseen} new {unseen === 1 ? "message" : "messages"}
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {/* Composer */}
              <footer className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:pb-2">
                {/* Why a message wasn't sent, right above the box */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: 6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: 6, height: 0 }}
                      transition={{ duration: 0.25, ease }}
                      className="overflow-hidden"
                    >
                      <div className="mb-2 flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                        <ShieldAlert aria-hidden="true" className="mt-px h-4 w-4 shrink-0 text-zinc-900 dark:text-zinc-100" />
                        <p className="text-[13px] leading-snug text-zinc-700 dark:text-zinc-300">{error}</p>
                        <button
                          type="button"
                          onClick={() => setError(null)}
                          aria-label="Dismiss"
                          className="-mr-1 ml-auto shrink-0 cursor-pointer rounded-md p-0.5 text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 dark:text-zinc-400"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.form
                  animate={composer}
                  onSubmit={send}
                  className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 pl-2 transition-colors focus-within:border-zinc-400 focus-within:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:focus-within:border-zinc-600 dark:focus-within:bg-zinc-900"
                >
                  <button
                    type="button"
                    onClick={() => !isOwnerSeed(profile.seed) && onProfileChange({ ...profile, seed: randomSeed() })}
                    title={isOwnerSeed(profile.seed) ? OWNER_NAME : "Tap for a new avatar"}
                    aria-label={isOwnerSeed(profile.seed) ? "Your photo" : "Generate a new avatar"}
                    className={isOwnerSeed(profile.seed) ? "cursor-default" : "cursor-pointer"}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={profile.seed}
                        initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
                        animate={{ rotate: 0, scale: 1, opacity: 1 }}
                        exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 380, damping: 22 }}
                        className="block"
                      >
                        <Avatar seed={profile.seed} size={30} />
                      </motion.span>
                    </AnimatePresence>
                  </button>
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => onType(e.target.value)}
                    placeholder="Say something nice…"
                    aria-label="Message"
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-zinc-900 outline-none placeholder:text-zinc-400 md:text-sm dark:text-zinc-100"
                  />
                  {input.length > BODY_MAX - 40 && (
                    <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">{BODY_MAX - input.length}</span>
                  )}
                  <motion.button
                    type="submit"
                    disabled={!input.trim() || sending}
                    whileTap={{ scale: 0.9 }}
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-zinc-900 text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-25 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </motion.button>
                </motion.form>

                <div className="mt-2 flex items-center justify-between gap-2 px-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                  {isOwnerSeed(profile.seed) ? (
                    <span className="inline-flex items-center gap-1">
                      as <span className="font-bold text-zinc-900 dark:text-zinc-100">{profile.nickname}</span>
                    </span>
                  ) : editing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveNick();
                      }}
                      className="flex flex-1 items-center gap-1.5"
                    >
                      as
                      <input
                        autoFocus
                        value={nickDraft}
                        onChange={(e) => setNickDraft(e.target.value.slice(0, NICK_MAX))}
                        onBlur={saveNick}
                        aria-label="Nickname"
                        placeholder="leave blank for a random name"
                        className="w-40 rounded-md border border-zinc-300 bg-white px-1.5 py-0.5 font-mono text-base font-bold md:w-36 md:text-[10px] text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                      />
                      <button type="submit" aria-label="Save nickname" className="cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100">
                        <Check className="h-3 w-3" />
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setNickDraft(profile.nickname);
                        setEditing(true);
                      }}
                      title="Change nickname"
                      className="group inline-flex cursor-pointer items-center gap-1"
                    >
                      as <span className="font-bold text-zinc-900 dark:text-zinc-100">{profile.nickname}</span>
                      <Pencil className="h-2.5 w-2.5 transition-colors group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
                    </button>
                  )}
                  <span className="hidden shrink-0 sm:inline">enter ↵ to send</span>
                </div>

              </footer>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body
  );
}
