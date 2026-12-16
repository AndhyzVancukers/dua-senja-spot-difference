// audio.js — tiny WebAudio chimes for Dua Senja. No files, no network:
// every sound is two or three sine notes with a soft decay. The context is
// created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function note(freq, delay, length, gain, type = 'sine') {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// A find rings higher the longer the streak runs.
export function chimeFind(streak) {
  const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
  note(base, 0, 0.35, 0.16);
  note(base * 1.5, 0.07, 0.4, 0.12);
}

export function buzzWrong() {
  note(196, 0, 0.22, 0.12, 'triangle');
  note(185, 0.09, 0.26, 0.12, 'triangle');
}

export function hintBell() {
  note(1318.5, 0, 0.5, 0.08);
  note(1760, 0.12, 0.55, 0.06);
}

export function fanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => note(freq, i * 0.13, 0.55, 0.14));
  note(1318.5, 0.56, 0.8, 0.12);
}

export function click() {
  note(880, 0, 0.09, 0.05, 'triangle');
}
