// audio-synth.js — synthesized WebAudio SFX and a slow ambient tide loop; no audio files.
let ctx = null;
let muted = false;
let musicNodes = null;

export function setAudioMuted(value) {
  muted = value;
  if (muted) stopAmbientMusic();
}
export function audioIsMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playCardSound(type) {
  if (type === 'attack') { tone(520, 0.16, 'sawtooth', 0.07, 140); tone(180, 0.2, 'triangle', 0.12, 70, 0.03); }
  else if (type === 'power') { tone(330, 0.4, 'sine', 0.12, 660); tone(495, 0.4, 'sine', 0.08, 990, 0.08); }
  else { tone(660, 0.18, 'triangle', 0.1, 880); }
}
export function playHitSound(big = false) {
  tone(big ? 110 : 160, 0.22, 'square', big ? 0.16 : 0.1, 55);
}
export function playBlockSound() { tone(240, 0.14, 'triangle', 0.12, 180); tone(720, 0.1, 'sine', 0.06); }
export function playCoinSound() { tone(1180, 0.09, 'sine', 0.09); tone(1560, 0.14, 'sine', 0.09, null, 0.07); }
export function playTurnSound() { tone(392, 0.16, 'sine', 0.09); tone(587, 0.2, 'sine', 0.09, null, 0.1); }
export function playVictorySound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, null, i * 0.13));
}
export function playDefeatSound() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.12, f * 0.94, i * 0.18));
}

export function startAmbientMusic() {
  if (muted || musicNodes) return;
  const ac = ensureContext();
  if (!ac) return;
  const master = ac.createGain();
  master.gain.value = 0.045;
  master.connect(ac.destination);
  const notes = [110, 164.8, 220, 261.6];
  const oscs = notes.map((f, i) => {
    const osc = ac.createOscillator();
    osc.type = i % 2 ? 'triangle' : 'sine';
    osc.frequency.value = f;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.07 + i * 0.03;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(master.gain);
    osc.connect(master);
    osc.start();
    lfo.start();
    return [osc, lfo];
  });
  musicNodes = { master, oscs };
}
export function stopAmbientMusic() {
  if (!musicNodes) return;
  for (const pair of musicNodes.oscs) for (const node of pair) { try { node.stop(); } catch { /* done */ } }
  musicNodes = null;
}
