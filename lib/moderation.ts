// lib/moderation.ts
// Community chat filter, shared by the browser (instant feedback) and the server (the real check).
// Messages and nicknames with swearing, slurs, sexual words or personal contact details are not sent at all.

// Word roots in English, Tagalog and Bisaya. A root also catches its longer forms
// ("fuck" → "fucking", "putang" → "putangina") unless it's marked exact with "=".
const WORDS = [
  // English
  "fuck", "fck", "fuk", "fvck", "motherfuck", "=shit", "=shits", "=shitty", "=shithead", "bullshit", "bitch", "biatch", "=ass", "asshole",
  "bastard", "=dick", "dickhead", "=dicks", "pussy", "cunt", "=cock", "=cocks", "nigga", "nigger", "slut", "whore",
  "faggot", "=fag", "=fags", "retard", "porn", "=nude", "=nudes", "=nudez", "horny", "=rape", "=raped", "rapist",
  "=kys", "=stfu", "=wtf", "=pornhub", "=xxx", "=sex", "=sexy", "=boobs", "=penis", "=vagina", "=dildo",
  "jerkoff", "blowjob", "handjob", "milf", "hentai",
  // Tagalog / Filipino
  "putang", "=puta", "=putah", "=pota", "=potah", "=tangina", "=tanginamo", "=tang ina", "=taena", "=tngina", "=tngnamo",
  "=gago", "=gaga", "=gagu", "=gagong", "=bobong", "=ulol", "=olol", "=ulul", "=bobo", "=boba", "=tanga", "=tangang", "=engot", "kupal",
  "=pakyu", "=pakshet", "=pakingshet", "tarantado", "punyeta", "=hayop ka", "pokpok", "kantot", "=jakol", "=jakulan",
  "=tite", "=titi", "=etits", "=burat", "=puke", "=pekpek", "=bilat", "=kiki", "=tamod", "=libog", "malibog", "=iyot",
  "=bayag", "=suso", "=salsal", "=chupa", "=tsupa", "=kantutan", "=hindot", "=leche ka", "=lintik ka", "=bwisit ka",
  "=inutil", "=hudas", "=demonyo ka", "=buwisit ka",
  // Bisaya
  "=yawa", "=yawaa", "=pisti", "=piste", "=buang", "=boang", "=bilatan", "=atay ka", "=animal ka", "=giatay",
];

// Leetspeak and look-alike characters people use to sneak words past filters
const LOOKALIKE: Record<string, string> = {
  "0": "o", "1": "i", "!": "i", "|": "i", "3": "e", "4": "a", "@": "a", "5": "s", "$": "s", "7": "t", "8": "b",
  "9": "g", "+": "t", "€": "e", "£": "l", "ü": "u", "ö": "o", "ä": "a", "í": "i", "é": "e", "á": "a", "ó": "o", "ú": "u",
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // accents
    .replace(/[0-9!|@$+€£]/g, (c) => LOOKALIKE[c] ?? c)
    .replace(/[*#._\-~^'"`]+/g, "") // f.u.c.k, f*ck, s-h-i-t
    .replace(/(.)\1{2,}/g, "$1$1") // fuuuuck → fuuck
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Each letter may repeat ("fuuck", "gaggo"); spaces inside a phrase may vary
const letters = (w: string) =>
  [...w].map((c) => (c === " " ? "\\s*" : `${escape(c)}+`)).join("");
const patterns = WORDS.map((w) => {
  const exact = w.startsWith("=");
  const word = exact ? w.slice(1) : w;
  return new RegExp(`(?:^|\\s)${letters(word)}${exact ? "(?=\\s|$)" : ""}`);
});

/** Spaced-out letters ("p u t a", "f u c k") joined back into words. */
function joinSpacedLetters(text: string) {
  return text.replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (m) => m.replace(/ /g, ""));
}

const PHONE = /(?:\+?63|0)\s*9(?:[\s-]*\d){9}\b|\b\d(?:[\s-]*\d){9,}\b/; // PH mobile numbers and other long numbers
const EMAIL = /[a-z0-9._%+-]+\s*(?:@|\(at\)|\[at\])\s*[a-z0-9-]+\s*(?:\.|\(dot\)|\[dot\])\s*[a-z]{2,}/i;

export type ModerationResult = { ok: true } | { ok: false; reason: "language" | "contact" };

/** Checks a chat message or nickname. */
export function moderate(text: string): ModerationResult {
  if (PHONE.test(text) || EMAIL.test(text)) return { ok: false, reason: "contact" };
  const plain = normalize(text);
  const forms = [plain, joinSpacedLetters(plain)];
  if (forms.some((f) => patterns.some((p) => p.test(f)))) return { ok: false, reason: "language" };
  return { ok: true };
}

/** Same filter for the Ask AI assistant, worded for a one-on-one chat. */
export const aiModerationMessage: Record<"language" | "contact", string> = {
  language: "Let's keep it friendly. That question has words that aren't allowed here.",
  contact: "For your safety, please don't share phone numbers or emails here.",
};

export const moderationMessage: Record<"language" | "contact", string> = {
  language: "Let's keep it friendly. That message has words that aren't allowed here.",
  contact: "For everyone's safety, phone numbers and emails can't be shared in the chat.",
};
