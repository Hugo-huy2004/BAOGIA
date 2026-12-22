// Every sound is made here, no files. Tunes: Jingle Bells (J. Pierpont, 1857) and Silent Night (F. X. Gruber, 1818), both public domain.
const NOTE = { G: 392, A: 440, B: 493.88, c: 523.25, d: 587.33, e: 659.25, f: 698.46, g: 783.99, a: 880, b: 987.77, C: 1046.5, D: 1174.66 };
const JINGLE = "e1 e1 e2 e1 e1 e2 e1 g1 c1.5 d.5 e4 f1 f1 f1.5 f.5 f1 e1 e1 e.5 e.5 e1 d1 d1 e1 d2 g2", SILENT = "g1.5 a.5 g1 e3 g1.5 a.5 g1 e3 D2 D1 b3 C2 C1 g3";
const TUNE = `${JINGLE} ${JINGLE.replace("e1 d1 d1 e1 d2 g2", "g1 g1 f1 d1 c4")} -3 ${SILENT} -4`.split(" ").map((w) => [NOTE[w[0]], parseFloat(w.slice(1))]);
export const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
export function buildSound() {
  let ctx, out, low = 0, on = false, timer = 0, at = 0, noise, beds = null;
  const tone = (f, len, vol, type = "sine", when = 0, slide = f, pan = 0) => {
    if (!on) return; const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); p.pan.value = Math.max(-1, Math.min(1, pan)); o.connect(g).connect(p).connect(out); o.start(t); o.stop(t + len + 0.02);
  };
  const hush = (f, len, vol, q = 0.8, to = f, rise = 0) => {
    if (!on) return; const t = ctx.currentTime, b = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); b.buffer = noise; b.loop = true; l.type = "bandpass"; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(to, t + len); l.Q.value = q;
    g.gain.setValueAtTime(rise ? 0.0001 : vol, t); if (rise) g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); b.connect(l).connect(g).connect(out); b.start(t, Math.random()); b.stop(t + len);
  };
  const play = () => { if (!on) return; const [f, beats] = TUNE[at], k = 1 - low * 0.94; if (f) { tone(f, 1.4, 0.05 * k); tone(f * 2, 0.8, 0.02 * k); tone(f * 3.01, 0.3, 0.008 * k); if (beats >= 2) tone(f / 2, 1.8, 0.028 * k); } at = (at + 1) % TUNE.length; timer = setTimeout(play, beats * 340); };
  /** Sounds that never stop, only come nearer or go away: wind, fire. */
  const bed = (f, q, type) => { const b = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(); b.buffer = noise; b.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; b.connect(l).connect(g).connect(out); b.start(0, Math.random()); return { l, g }; };
  const bell = (k = 1, pan = 0) => { tone(1046 * k, 1.5, 0.09, "sine", 0, 1046 * k, pan); tone(1568 * k, 1, 0.045, "sine", 0.02, 1568 * k, pan); tone(2637 * k, 0.5, 0.02, "sine", 0, 2637 * k, pan); };
  return {
    set(next) {
      if (next === on) return; if (next && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.75; const soft = ctx.createDynamicsCompressor(); out.connect(soft).connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1; beds = { wind: bed(420, 0.7, "bandpass"), fire: bed(900, 0.4, "lowpass") }; }
      on = next; clearTimeout(timer); if (on) { ctx.resume(); play(); } else ctx?.suspend();
    },
    /** k 0..1: the music steps back while somebody speaks. */
    duck(k) { low = Math.max(0, Math.min(1, k)); },
    /** wind, fire: how near they are, 0..1 */
    mix(wind, fire, t) { if (!on) return; const n = ctx.currentTime; beds.wind.g.gain.setTargetAtTime(wind * (0.05 + Math.sin(t * 0.37) * 0.025), n, 0.3); beds.wind.l.frequency.setTargetAtTime(420 + Math.sin(t * 0.23) * 190, n, 0.5); beds.fire.g.gain.setTargetAtTime(fire * 0.05, n, 0.2); if (fire > 0.2 && Math.random() < 0.12) hush(1800 + Math.random() * 2600, 0.03, 0.16 * fire, 3); },
    /** What is underfoot decides how a step sounds. */
    step(ground, k = 1) { if (ground === "wood") { hush(260, 0.09, 0.3 * k, 1.6); tone(120, 0.06, 0.05 * k, "triangle", 0, 80); } else if (ground === "stone") { hush(2300, 0.05, 0.07 * k, 1.8); hush(900, 0.07, 0.07 * k, 1); } else if (ground === "ice") hush(4200, 0.22, 0.035 * k, 2.5, 2600); else { hush(1300 + Math.random() * 600, 0.1, 0.11 * k, 1.3); setTimeout(() => hush(2400, 0.05, 0.035 * k, 1.5), 38); } },
    /** A little voice: one blip for every few letters. */
    say(pitch, n = 9) { for (let i = 0; i < n; i += 1) tone(pitch * (0.88 + Math.random() * 0.28), 0.075, 0.035, "triangle", i * 0.085, pitch * (0.8 + Math.random() * 0.4)); },
    toss: () => hush(700, 0.2, 0.1, 0.8, 1800), thud: () => { hush(420, 0.16, 0.32); hush(2600, 0.08, 0.06); }, pop: () => tone(300, 0.14, 0.08, "triangle", 0, 620), puff: () => hush(300, 0.9, 0.12, 0.6, 900, 0.25),
    bell, note: (i, len = 0.9) => { const f = SCALE[i % 7]; tone(f, len, 0.11); tone(f * 2, len * 0.6, 0.04); tone(f * 4.02, len * 0.25, 0.015); }, bark: () => { tone(420, 0.09, 0.1, "sawtooth", 0, 230); tone(480, 0.1, 0.1, "sawtooth", 0.17, 250); }, ho: () => [0, 0.32, 0.64].forEach((w) => { tone(150, 0.24, 0.16, "sawtooth", w, 105); tone(300, 0.2, 0.05, "triangle", w, 210); }),
    door: () => { tone(1568, 0.7, 0.07); tone(2093, 0.8, 0.05, "sine", 0.09); hush(240, 0.35, 0.16, 1, 500); }, wave: (i = 0) => { hush(240, 1.8, 0.2, 0.7, 2600, 0.7); [0, 2, 4, 7].forEach((k, n) => tone(SCALE[(i + k) % 7] * (k > 6 ? 2 : 1), 1.6, 0.055, "sine", 0.15 + n * 0.12)); }, fade: () => hush(1800, 1.6, 0.16, 0.6, 160, 0.2),
    win: () => { [0, 2, 4, 5, 4, 5, 6].forEach((k, n) => { tone(SCALE[k], 0.9, 0.09, "sine", n * 0.13); tone(SCALE[k] * 2, 0.6, 0.04, "sine", n * 0.13); }); setTimeout(() => bell(0.75, -0.5), 950); setTimeout(() => bell(1, 0.5), 1150); setTimeout(() => bell(1.5), 1350); }, boom: (k = 1) => { hush(160, 0.8, 0.35 * k, 0.5); hush(3600, 0.6, 0.035 * k); }, sleigh: () => { for (let i = 0; i < 12; i += 1) tone(3100 + (i % 3) * 420, 0.09, 0.022, "sine", i * 0.14, 3000, Math.sin(i / 4)); },
    free: () => ctx?.close(),
  };
}
