// utils/sound.ts
// UI sounds made live in the browser with the Web Audio API: short bursts of filtered
// noise and soft sine tones, so there is no file to download and nothing to decode.
// The recipes follow the MIT-licensed Cuelume library (tick, press, release, chime).
//
//   hover   → tick     (mouse only, once per button)
//   press   → mouse button goes down
//   release → mouse button comes up
//   click   → press + release together (touch, keyboard, and code that calls playSound)
//   sound on → chime (sound off is silent)
//   light/dark switch → toggle (two quick clicks), close buttons → droplet, buttons that open a panel → bloom
//   Levels and recipes match Cuelume's defaults (its master gain × 6)

type SoundType = "click";

type Layer =
  | { kind: "noise"; freq: number; q: number; peak: number; decay: number; offset?: number; attack?: number }
  | { kind: "tone"; freq: number; peak: number; decay: number; offset?: number; attack?: number; glideTo?: number; glideTime?: number; detune?: number };

const ATTACK = 0.001;

const TICK: Layer[] = [
  { kind: "noise", freq: 5400, q: 1.8, peak: 0.14, decay: 0.018 },
  { kind: "tone", freq: 2600, peak: 0.018, decay: 0.012 },
];
const PRESS: Layer[] = [{ kind: "noise", freq: 1700, q: 1.4, peak: 0.13, decay: 0.02 }];
const RELEASE: Layer[] = [
  { kind: "noise", freq: 4600, q: 1.8, peak: 0.12, decay: 0.016 },
  { kind: "tone", freq: 3200, peak: 0.02, decay: 0.05, offset: 0.006 },
];
// Two soft bell notes (C6 → G6) with a short, dark shimmer: Cuelume's "chime"
const CHIME: Layer[] = [
  { kind: "tone", freq: 1046.5, peak: 0.09, decay: 0.22, attack: 0.006 },
  { kind: "tone", freq: 1568, peak: 0.08, decay: 0.26, attack: 0.006, offset: 0.09 },
];
const ECHO = { delay: 0.12, feedback: 0.25, wet: 0.18, lowpass: 4000 };
// Light/dark switch: two quick clicks, the second one brighter
const TOGGLE: Layer[] = [
  { kind: "noise", freq: 2200, q: 1.6, peak: 0.12, decay: 0.016 },
  { kind: "noise", freq: 3800, q: 1.6, peak: 0.1, decay: 0.02, offset: 0.024 },
];
// Close: a drop that falls in pitch
const DROPLET: Layer[] = [{ kind: "tone", freq: 1200, glideTo: 550, glideTime: 0.14, peak: 0.075, decay: 0.2, attack: 0.004 }];
const DROPLET_ECHO = { delay: 0.09, feedback: 0.2, wet: 0.15, lowpass: 3000 };
// Open a panel: a soft, slightly detuned swell
const BLOOM: Layer[] = [
  { kind: "tone", freq: 528, peak: 0.06, decay: 0.32, attack: 0.06 },
  { kind: "tone", freq: 528, detune: 12, peak: 0.05, decay: 0.34, attack: 0.06 },
];
const BLOOM_ECHO = { delay: 0.15, feedback: 0.2, wet: 0.12, lowpass: 2500 };

// Overall levels: Cuelume's master gain × 6 (0.4 for clicks, 0.5 for chimes)
const HOVER_VOLUME = 2.4;
const CLICK_VOLUME = 2.4;
const DROPLET_VOLUME = 3.3; // 0.55 × 6
const CHIME_VOLUME = 3;

// Ignore repeats within this window: touch + click double-fire, and buttons that
// also call playSound() in onClick right after the global sound
const THROTTLE_MS = 150;
const HOVER_THROTTLE_MS = 150; // sweeping across a row of buttons stays calm
// After a mouse press, the click that follows already has its sound
const PRESS_COVERS_CLICK_MS = 800;

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastPlayed = 0;
let lastHover = 0;
let lastPress = 0;

function muted() {
  try {
    return localStorage.getItem("portfolio_muted") === "true";
  } catch {
    return false;
  }
}

function getContext() {
  if (ctx) return ctx;
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    return null;
  }
  return ctx;
}

function render(context: BaseAudioContext, layers: Layer[], volume: number, echo?: typeof ECHO) {
  const t = context.currentTime;
  const out = context.createGain();
  out.gain.value = volume;
  out.connect(context.destination);

  // Optional echo: a few quiet, darker repeats that fade out
  const echoNodes: AudioNode[] = [];
  if (echo) {
    const delay = context.createDelay(1);
    delay.delayTime.value = echo.delay;
    const tone = context.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = echo.lowpass;
    const feedback = context.createGain();
    feedback.gain.value = echo.feedback;
    const wet = context.createGain();
    wet.gain.value = echo.wet;
    out.connect(delay);
    delay.connect(tone).connect(feedback).connect(delay);
    tone.connect(wet).connect(context.destination);
    echoNodes.push(delay, tone, feedback, wet);
  }

  for (const layer of layers) {
    const start = t + (layer.offset ?? 0);
    const attack = layer.attack ?? ATTACK;
    const env = context.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(layer.peak, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, start + attack + layer.decay);
    env.connect(out);
    const end = start + attack + layer.decay + 0.03;

    if (layer.kind === "noise") {
      if (!noise) {
        noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.1), context.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      const src = context.createBufferSource();
      src.buffer = noise;
      const band = context.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = layer.freq;
      band.Q.value = layer.q;
      src.connect(band).connect(env);
      src.start(start);
      src.stop(end);
    } else {
      const osc = context.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(layer.freq, start);
      if (layer.detune) osc.detune.value = layer.detune;
      if (layer.glideTo) osc.frequency.exponentialRampToValueAtTime(layer.glideTo, start + (layer.glideTime ?? attack + layer.decay));
      osc.connect(env);
      osc.start(start);
      osc.stop(end);
    }
  }
  if (context instanceof OfflineAudioContext) return; // a recording: gone once it is made
  setTimeout(() => {
    out.disconnect();
    echoNodes.forEach((n) => n.disconnect());
  }, echo ? 1400 : 200);
}

/* The light/dark sound plays at the very moment the whole page changes color. Building it from a dozen
   audio nodes held up the start of the circle on slow phones, so it is recorded once ahead of time
   (same recipe) and a click only has to start the recording. */
let toggleRecording: AudioBuffer | null = null;

function recordToggle(context: AudioContext) {
  try {
    const studio = new OfflineAudioContext(1, Math.ceil(context.sampleRate * 0.12), context.sampleRate);
    render(studio, TOGGLE, CLICK_VOLUME);
    studio.startRendering().then((b) => (toggleRecording = b), () => {});
  } catch {} // not supported: it is built on the click, as before
}

function startToggle(context: AudioContext) {
  if (!toggleRecording) return render(context, TOGGLE, CLICK_VOLUME);
  const src = context.createBufferSource();
  src.buffer = toggleRecording;
  src.connect(context.destination);
  src.start();
}

let waiting = 0;

/** Plays now, or right after the browser lets audio start (first click or key press). Only the last
 *  sound waits: a few swipes before the first tap must not all play at once. */
function play(layers: Layer[], volume: number, echo?: typeof ECHO) {
  const context = getContext();
  if (!context) return;
  if (context.state === "running") render(context, layers, volume, echo);
  else {
    const mine = ++waiting;
    context.resume().then(() => mine === waiting && render(context, layers, volume, echo), () => {});
  }
}

/** Creates the audio context early so the first sound starts without delay. */
export function preloadSounds() {
  const context = getContext();
  if (context && !toggleRecording) recordToggle(context);
}

/** Mouse button down on something clickable. */
export function playPress() {
  if (muted()) return;
  lastPress = lastPlayed = Date.now();
  play(PRESS, CLICK_VOLUME);
}

export type ReleaseKind = "release" | "droplet" | "bloom";

/** Mouse button up after a press on something clickable: a close button drips, one that opens a panel blooms. */
export function playRelease(kind: ReleaseKind = "release") {
  if (muted()) return;
  if (kind === "droplet") play(DROPLET, DROPLET_VOLUME, DROPLET_ECHO);
  else if (kind === "bloom") play(BLOOM, CHIME_VOLUME, BLOOM_ECHO);
  else play(RELEASE, CLICK_VOLUME);
}

/** Light/dark switch (and other on/off choices): a quick double click, in place of press and release. */
export function playToggle() {
  if (typeof window === "undefined" || muted()) return;
  const now = Date.now();
  if (now - lastPlayed < 60) return;
  lastPlayed = now;
  const context = getContext();
  if (!context) return;
  if (context.state === "running") startToggle(context);
  else context.resume().then(() => startToggle(context), () => {});
}

export const playSound = (type: SoundType) => {
  if (typeof window === "undefined" || muted()) return;
  const now = Date.now();
  if (type === "click" && now - lastPress < PRESS_COVERS_CLICK_MS) return;
  if (now - lastPlayed < THROTTLE_MS) return;
  lastPlayed = now;
  if (type === "click") play([...PRESS, ...RELEASE.map((l) => ({ ...l, offset: (l.offset ?? 0) + 0.045 }))], CLICK_VOLUME);
};

/** The sound on/off button: the chime once when sound comes on; turning it off is silent
 *  (a second, falling chime sounded like an echo). */
export function playSoundToggle(on: boolean) {
  if (typeof window === "undefined" || !on) return;
  play(CHIME, CHIME_VOLUME, ECHO);
}

/** Mouse enters a button or link. Silent until audio has been allowed by a first click. */
export function playHover() {
  if (typeof window === "undefined" || muted()) return;
  const now = performance.now();
  if (now - lastHover < HOVER_THROTTLE_MS) return;
  lastHover = now;
  const context = getContext();
  if (!context || context.state !== "running") return;
  render(context, TICK, HOVER_VOLUME);
}
