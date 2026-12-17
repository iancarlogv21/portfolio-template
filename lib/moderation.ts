// lib/moderation.ts
// Community chat filter, shared by the browser (instant feedback) and the server (the real check).
// Messages and nicknames with swearing, slurs, sexual words or personal contact details are not sent at all.

// Word roots in English, Tagalog, Bisaya, Ilocano and Kapampangan. A root also catches its longer forms
// ("fuck" → "fucking", "putang" → "putangina") unless it's marked exact with "=".
// "*" matches anywhere, even glued inside another word ("whatthefuck"). Keep risky roots exact: "gaga" must not block "gagawin".
// Exact words still match with a Tagalog ending stuck on ("gagoka", "bobomo").
const WORDS = [
  // English
  "fuck", "fck", "fuk", "fvck", "motherfuck", "=shit", "=shits", "=shitty", "=shithead", "bullshit", "bitch", "biatch", "=ass", "asshole",
  "bastard", "=dick", "dickhead", "=dicks", "pussy", "cunt", "=cock", "=cocks", "nigga", "nigger", "slut", "whore",
  "faggot", "=fag", "=fags", "retard", "porn", "=nude", "=nudes", "=nudez", "horny", "=rape", "=raped", "rapist",
  "=kys", "=stfu", "=wtf", "=pornhub", "=xxx", "=sex", "=sexy", "=boobs", "=penis", "=vagina", "=dildo",
  "jerkoff", "blowjob", "handjob", "milf", "hentai",
  "=boob", "=tits", "=titties", "=cum", "=anal", "=twat", "wanker", "dumbass", "jackass", "masturbat", "orgasm",
  "=idiot", "=idiots", "=moron", "=morons", "=kill yourself",
  // Tagalog / Filipino
  "putang", "=puta", "=putah", "=pota", "=potah", "=tangina", "=tanginamo", "=tang ina", "=taena", "=tngina", "=tngnamo",
  "=gago", "=gaga", "=gagu", "=gagong", "=bobong", "=ulol", "=olol", "=ulul", "=bobo", "=boba", "=tanga", "=tangang", "=engot", "kupal",
  "=pakyu", "=pakshet", "=pakingshet", "tarantado", "punyeta", "=hayop ka", "pokpok", "kantot", "=jakol", "=jakulan",
  "=tite", "=titi", "=etits", "=burat", "=puke", "=pekpek", "=bilat", "=kiki", "=tamod", "=libog", "malibog", "=iyot",
  "=bayag", "=suso", "=salsal", "=chupa", "=tsupa", "=kantutan", "=hindot", "=leche ka", "=lintik ka", "=bwisit ka",
  "=inutil", "=hudas", "=demonyo ka", "=buwisit ka",
  "bugok", "=bogok", "gunggong", "=ungas", "siraulo", "=sira ulo", "=sira ang ulo", "=ogag", "=tanginang", "=tangena", "=tanginamoka",
  "=kingina", "=kinginamo", "=putragis", "=amputa", "=puki", "=puking ina", "tarantada", "=abnoy", "=shunga", "=hangal",
  "=fakyu", "=pakyo", "kantut", "=iyutan", "=tae", "=hayup ka", "=walanghiya", "=walang hiya ka", "=burikat", "=puta ka",
  // Bisaya
  "=yawa", "=yawaa", "=pisti", "=piste", "=buang", "=boang", "=bilatan", "=atay ka", "=animal ka", "=giatay",
  // English: more swearing and insults
  "*fuck", "*bitch", "*asshole", "*whore", "=mf", "=mofo", "=fker", "=fkn", "=fcuk", "phuck", "=phuk", "=fuq", "=gtfo", "=omfg", "=ffs",
  "=shite", "dipshit", "horseshit", "=sht", "=btch", "=biotch", "=arse", "arsehole", "asswipe", "asshat", "=fatass", "douche", "=prick",
  "=bollocks", "=hoe", "=hoes", "=thot", "=skank", "=hooker", "=hookers", "prostitut", "cocksuck", "=dik", "=dck", "=incel", "=imbecile",
  "=loser", "=youre stupid", "=you are stupid", "=ur stupid", "=stupid ka", "=youre ugly", "=you are ugly", "=ur ugly", "=ugly ka",
  // English: sexual
  "=pusy", "=clit", "=clitoris", "=vulva", "=ballsack", "=nutsack", "=scrotum", "=testicle", "=testicles", "cumshot", "=cumming", "=jizz",
  "=semen", "=sperm", "ejaculat", "=erection", "=boner", "threesome", "gangbang", "bukkake", "creampie", "deepthroat", "footjob", "rimjob",
  "=fap", "=fapping", "onlyfans", "xvideos", "=xnxx", "xhamster", "redtube", "youporn", "brazzers", "=nsfw", "=bdsm", "=bondage",
  "=fetish", "=kinky", "=stripper", "striptease", "=topless", "upskirt", "camgirl", "=sexting", "=suck my", "=send nudes",
  "molest", "pedophil", "paedophil", "=pedo", "=pedos", "incest", "bestiality",
  // English: slurs and threats
  "=nigg", "=niggs", "=negro", "=chink", "=chinks", "=gook", "=spic", "=kike", "=tranny", "=dyke", "=coon", "=beaner", "wetback", "raghead",
  "=kill urself", "=kill your self", "=go die", "=i will kill you", "=ill kill you", "=neck yourself", "=hang yourself",
  // Tagalog: short and altered spellings
  "*tangina", "*kingina", "*kinangina", "*pukingina", "*pukinangina", "bwakanang", "buwakanang", "=tangna", "=tangnang", "=tngna", "=tngnmo",
  "=ptngina", "ptangina", "=ptang ina", "=ptng ina", "=potangina", "potangina", "=inamo", "=nyeta", "=nyetang", "=ggo", "=bbo", "=tnga",
  "=pkyu", "=pakshit", "=paksyet", "=syet", "=lecheng", "=lintek", "=lintik na", "=punyemas", "hinayupak", "=pesteng", "=peste ka",
  // Tagalog: insults
  "kagaguhan", "katangahan", "kabobohan", "katarantaduhan", "=ginagago", "=gaguhan", "=tatanga tanga", "=bobita", "=bobito", "=boplaks",
  "=bopols", "=bopol", "=bonak", "=tongak", "=tukmol", "=ulaga", "=kumag", "=mangmang", "=ungog", "=timang", "=baliw ka", "=sinto sinto",
  "=sintu sinto", "=hampas lupa", "=patay gutom", "=pangit mo", "=panget mo", "=ang pangit ng mukha mo", "=ang panget ng mukha mo",
  "=baboy ka", "=unggoy ka", "=bastos ka", "=kadiri ka", "=epal ka", "=wala kang kwenta", "=wala kang silbi", "=wala kang utak", "=walang utak",
  "malandi", "haliparot", "=landi mo", "=kaladkarin",
  // Tagalog: sexual
  "*kantot", "*kantut", "kinantot", "kinantut", "kinakantot", "nakikipagkantutan", "*hindot", "*pokpok", "*libog", "kalibugan", "=libugan", "=malibugan", "=jakolin", "=jakulin", "nagjajakol", "nagjakol",
  "=nagsasalsal", "=magsalsal", "=chupain", "=tsupain", "=chumupa", "=tsumupa", "=brotsa", "=brotsahin", "=jugjug", "=jugjugan", "=torjak",
  "=chukchakan", "=laspag", "=nilaspag", "manyak", "=minanyak", "=betlog", "=bulbul", "=bolbol", "=tinggil", "=utong", "=pwet", "=puwet",
  "=tarugo", "=etneb", "=uten", "=titing", "=kepyas", "=kipay", "=hubadera", "=maghubad ka", "=hubad ka", "=gahasa", "ginahasa", "gahasain",
  // Tagalog: threats
  "=mamatay ka", "=mamatay ka na", "=mamatay ka na sana", "=magpakamatay ka", "=magpakamatay ka na", "=patayin kita", "=papatayin kita", "=sasaksakin kita",
  // Bisaya
  "=bayot", "=oten", "=otin", "=lubot", "=iyuta", "=iyoton", "=iyuton", "=kaiyot", "=pisot", "=amaw", "=bugo ka", "=bogo ka", "=yawaon",
  "=pisting yawa", "=animala", "=giatay ka", "=bilatsina", "=bilat sa",
  // Ilocano and Kapampangan
  "=ukinam", "=ukinnam", "=ukininam", "=ukinana", "=okinam", "=okinnam", "=okininam", "=okinana", "=murit ka", "=mulala ka",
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
    .replace(/(.)\1{3,}/g, "$1$1$1") // fuuuuuck → fuuuck
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Each letter may repeat ("fuuck", "gaggo"); spaces inside a phrase may vary
const letters = (w: string) =>
  [...w].map((c) => (c === " " ? "\\s*" : `${escape(c)}+`)).join("");
const patterns = WORDS.map((w) => {
  if (w.startsWith("*")) return new RegExp(letters(w.slice(1)));
  const exact = w.startsWith("=");
  const word = exact ? w.slice(1) : w;
  return new RegExp(`(?:^|\\s)${letters(word)}${exact ? "(?:ka|mo|kayo|nyo|niyo|ng)?(?=\\s|$)" : ""}`);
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

/** Same filter for the AI assistant, worded for a one-on-one chat. */
export const aiModerationMessage: Record<"language" | "contact", string> = {
  language: "Let's keep it friendly. That question has words that aren't allowed here.",
  contact: "For your safety, please don't share phone numbers or emails here.",
};

export const moderationMessage: Record<"language" | "contact", string> = {
  language: "Let's keep it friendly. That message has words that aren't allowed here.",
  contact: "For everyone's safety, phone numbers and emails can't be shared in the chat.",
};
