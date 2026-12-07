// audio.js — the sounds of Mira and the Lantern Road, synthesised with WebAudio:
// no sound file is loaded. Everything is lazy (the context starts on the
// first gesture) and every call is safe when there is no audio at all.

let ctx = null;
let muted = false;

function ac() {
  if (muted) return null;
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

/** Start the context on a user gesture; harmless to call twice. */
export function unlockAudio() {
  const c = ac();
  if (c && c.state === 'suspended') c.resume().catch(() => { /* audio stays off */ });
}

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

function tone(freq, seconds, type, gain, when = 0) {
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.08, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  } catch {
    // A blocked context must never break the game.
  }
}

/** A soft click for footsteps and buttons. */
export function playClick() { tone(660, 0.07, 'triangle', 0.05); }

/** A warm chime when a puzzle piece lands right. */
export function playChime() {
  tone(523.25, 0.5, 'sine', 0.07);
  tone(783.99, 0.6, 'sine', 0.06, 0.09);
  tone(1046.5, 0.8, 'sine', 0.05, 0.18);
}

/** A low spark for the flint. */
export function playSpark() {
  tone(180, 0.12, 'sawtooth', 0.04);
  tone(2400, 0.05, 'square', 0.02, 0.02);
}

/** The dawn chord when the great lantern lights. */
export function playDawn() {
  const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
  notes.forEach((n, i) => tone(n, 1.6, 'sine', 0.06, i * 0.12));
}
