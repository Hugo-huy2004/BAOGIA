// The twelve Hugo Studio friends as living 3D puppets. Made in ~/hugo-mascots; edit there, then run tools/sync.sh.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import FACES from "./faces.json";

export const FRIENDS = ["geminus", "aries", "taurus", "cancer", "leo", "virgo", "libra", "scorpius", "sagittarius", "capricornus", "aquarius", "pisces"];
const PARTS = ["body", ...["arm", "hand", "foot", "eye", "pupil", "brow", "ear", "item", "lids", "lid", "under", "cheek"].flatMap((p) => [`${p}_l`, `${p}_r`])];
const cache = new Map(), paints = new Map(), loader = new GLTFLoader();

// Same clay for everybody, with a soft coloured edge so they read well on light and on dark pages.
function paint(m) {
  if (paints.has(m.name)) return paints.get(m.name);
  const kind = m.name.split("#")[0], c = new THREE.MeshStandardMaterial({ color: m.color, side: THREE.DoubleSide, roughness: { gold: 0.32, eye: 0.12 }[kind] ?? 0.46, metalness: kind === "gold" ? 0.35 : 0 });
  if (kind === "gold") c.emissive.copy(m.color).multiplyScalar(0.18);
  c.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", "float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.8);outgoingLight+=rim*mix(vec3(.5,.32,.9),vec3(.3,.7,1.),smoothstep(-.6,.6,normal.x))*.16;\n#include <opaque_fragment>"); };
  c.customProgramCacheKey = () => "hugo-clay"; paints.set(m.name, c); return c;
}

function load(id) {
  if (!cache.has(id)) {
    const job = loader.loadAsync(`/mascots/${id}.glb`).then(({ scene }) => {
      scene.traverse((o) => { if (o.isMesh) o.material = paint(o.material); });
      return scene;
    });
    job.catch(() => cache.delete(id)); cache.set(id, job);
  }
  return cache.get(id);
}

/** A friend you can put in a scene at once; the model walks in when it has loaded (`m.userData.ready`). Feet at y = 0, face to +z. */
export function createFriend(id) {
  const m = new THREE.Group(), u = m.userData = { id, parts: null, rest: {}, turn: {}, mouth: [], seed: FRIENDS.indexOf(id) * 1.7, squash: 0, squashV: 0, lean: 0, leanV: 0, pitch: 0, face: null, lips: {}, said: null, saidAt: 0, track: null, arms: [0, 0, 0, 0], armsV: [0, 0, 0, 0], ears: 0, earsV: 0, hop: 0, hopH: 0, was: null };
  u.ready = load(id).then((scene) => {
    const copy = scene.clone(true); m.add(copy); u.parts = {};
    PARTS.forEach((n) => { const o = copy.getObjectByName(n); if (o) { u.parts[n] = o; u.rest[n] = o.position.clone(); u.turn[n] = o.quaternion.clone(); } });
    u.mouth = []; copy.traverse((o) => { if (o.morphTargetInfluences) u.mouth.push(o); });
    return m;
  });
  u.ready.catch(() => { /* offline: the page simply has no friend this time */ });
  return m;
}

const { sin, cos, abs, max, min, exp } = Math;
// Arms by gesture: raise left, raise right, swing left, swing right (a negative swing reaches forward).
const GESTURE = {
  rest: (t) => [0.06 + sin(t * 2) * 0.03, 0.06 + sin(t * 2 + 1) * 0.03, 0, 0], wave: (t) => [2.3 + sin(t * 11) * 0.34, 0.1, 0, 0], cheer: (t) => [2.2 + sin(t * 13) * 0.2, 2.2 + sin(t * 13 + 1) * 0.2, 0, 0],
  run: (t, w) => [0.3, 0.3, sin(t * w) * 0.9, -sin(t * w) * 0.9], point: () => [1.5, 0.05, -0.7, 0], type: (t) => [0.1, 0.1, -1.2 + sin(t * 15) * 0.25, -1.2 - sin(t * 15) * 0.25], think: () => [0.1, 0, -1.9, 0], cover: () => [0, 0, -2.3, -2.3],
  fly: (t) => [2.7, 0.7 + sin(t * 4) * 0.1, 0, 0.3], droop: () => [-0.12, -0.12, 0.1, 0.1], push: () => [0.2, 0.2, -1.5, -1.5], rub: (t) => [1.5 + sin(t * 20) * 0.2, 1.5 - sin(t * 20) * 0.2, -0.9, -0.9], shrug: () => [0.95, 0.95, -0.3, -0.3],
  warm: (t) => [0, 0, -1.25 + sin(t * 5) * 0.05, -1.25 + sin(t * 5) * 0.05], flail: (t) => [1.7 + sin(t * 21) * 0.7, 1.7 + sin(t * 19 + 2) * 0.7, 0, 0], snip: (t) => [1.6 + max(0, sin(t * 10)) * 0.4, 1.6 + max(0, sin(t * 10 + 1)) * 0.4, -0.2, -0.2], swim: (t) => [0.9 + sin(t * 7) * 0.5, 0.9 + sin(t * 7) * 0.5, 0, 0],
};
// Faces: 36 feelings from faces.json (the film uses the same table). Any two can be mixed in any amount, so a face is hardly ever seen twice.
const NUMS = ["up", "upL", "upR", "lo", "loL", "loR", "tilt", "brow", "browL", "browR", "frown", "wide", "pupil", "blush", "gx", "gy", "shake"];
export const FEELINGS = Object.keys(FACES.feelings);
const MERRY = ["happy", "joy", "calm", "excited", "laugh", "cheeky", "wink", "curious", "proud", "hopeful", "shy", "love", "thinking", "awe", "sly", "touched", "confused", "wow"].filter((n) => FACES.feelings[n]), OLD = { doze: "asleep" };
/** "joy" or { joy: 0.6, shy: 0.4 } → the numbers of one face. */
function feel(mix) {
  const list = typeof mix === "string" ? [[OLD[mix] || mix, 1]] : Object.entries(mix), all = list.reduce((s, [, w]) => s + w, 0) || 1, F = { mouth: {} };
  NUMS.forEach((k) => { F[k] = 0; }); FACES.mouths.forEach((k) => { F.mouth[k] = 0; });
  for (const [n, w] of list) { const f = FACES.feelings[n] || FACES.feelings.happy, sum = Object.values(f.mouth).reduce((a, b) => a + b, 0); NUMS.forEach((k) => { F[k] += (w / all) * (f[k] ?? (k === "pupil" ? 1 : 0)); }); for (const [k, v] of Object.entries(f.mouth)) F.mouth[k] += ((w / all) * v) / sum; }
  return F;
}
// Left alone, a friend's feelings wander: two at a time, in changing amounts.
const wander = (t, seed) => { const k = Math.floor(t / 3.1 + seed), dice = (n) => { const x = Math.sin(k * 12.9898 + seed * 78.233 + n * 37.719) * 43758.5453; return x - Math.floor(x); }; return { [MERRY[Math.floor(dice(1) * MERRY.length)]]: 0.45 + dice(2) * 0.55, [MERRY[Math.floor(dice(3) * MERRY.length)]]: dice(4) * 0.5 + 0.01 }; };
/** Mouth shapes of one spoken syllable. Vietnamese by its vowels; other scripts get a steady, varied chatter. */
function shapes(word) {
  const w = word.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/\p{M}/gu, (c) => (c === "\u031b" ? c : "")).replace(/[^a-z\p{M}]/gu, ""); if (!w) return [[["a", "e", "o", "u"][word.charCodeAt(0) % 4], 0.9]];
  const out = /^[mbp]/.test(w) ? [["m", 1]] : /^([vxs]|ch|tr|d|n|l|t)/.test(w) ? [["e", 0.35]] : [], core = w.replace(/^(qu|gi(?=[aeiou])|[^aeiouy]+)/, (m) => (m === "qu" ? "u" : "")).match(/^([aeiouy]\u031b?)+/)?.[0] || "a";
  for (const v of core.match(/[aeiouy]\u031b?/g)) out.push({ a: ["a", 1], e: ["e", 1], i: ["e", 0.8], y: ["e", 0.8], o: ["o", 1], u: ["u", 1], "o\u031b": ["a", 0.55], "u\u031b": ["e", 0.55] }[v]);
  if (/[mp]$/.test(w)) out.push(["m", 1]); return out;
}
/** A line of text → [from, to, shape, strength]…, about six syllables a second with a breath at every comma. */
function speech(text) {
  const keys = []; let at = 0.1;
  for (const bit of text.match(/[\u4e00-\u9fff]|[^\s\u4e00-\u9fff]+/g) || []) {
    const parts = /^[ -~]+$/.test(bit) ? bit.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]+$)?/gi) || [bit] : [bit];
    for (const p of parts) { if (!/[\p{L}\p{N}]/u.test(p)) continue; const sh = shapes(p), d = 0.165 / sh.length; for (const [n, k] of sh) { keys.push([at, at + d * 1.2, n, k]); at += d; } }
    if (/[.!?…。！？]$/.test(bit)) at += 0.3; else if (/[,，;:]$/.test(bit)) at += 0.16;
  }
  return { keys, end: at };
}
/** How long the friend needs to say this, in seconds. */
export const spoken = (text) => speech(text).end;
const LOOK = { x: 0, y: 0 }, RAD = Math.PI / 180, SPIN = new THREE.Quaternion(), OUT = new THREE.Vector3(0, 0, 1), roll_ = (o, rest, a) => o.quaternion.copy(rest).multiply(SPIN.setFromAxisAngle(OUT, a));

/** One frame of acting. Everything overshoots a little and settles. */
export function perform(m, t, dt, { gesture = "rest", mood = null, talk = false, walk = 0, gaze = LOOK, lean = 0, pitch = 0, dizzy = 0 } = {}) {
  const u = m.userData, p = u.parts; if (!p) return;
  const ease = (r) => 1 - exp(-r * dt), pace = walk ? 7 + walk * 4 : 12, r = u.rest, F = feel(mood || wander(t, u.seed));
  if (u.hop > 0) { u.hop += dt / (0.36 + u.hopH * 0.24); if (u.hop >= 1) { u.hop = 0; u.squashV = -3.2 - u.hopH * 2; } }
  const air = u.hop > 0 ? 4 * u.hop * (1 - u.hop) * u.hopH : 0, step = sin(t * pace), roll = cos(t * pace);
  u.squashV += (((u.hop > 0 ? 0.1 : 0) + sin(t * 2.1 + u.seed) * 0.012 - u.squash) * 240 - u.squashV * 15) * dt; u.squash += u.squashV * dt;
  u.leanV += ((lean + (walk ? step * 0.09 : sin(t * 0.8 + u.seed) * 0.02) - u.lean) * 90 - u.leanV * 10) * dt; u.lean += u.leanV * dt; u.pitch += (pitch - u.pitch) * ease(9);
  const q = max(0.6, min(1.35, 1 + u.squash)), side = 1 / Math.sqrt(q);
  p.body.scale.set(side, q, side); p.body.rotation.set(u.pitch, 0, u.lean); p.body.position.set(r.body.x, r.body.y + air + (walk ? abs(step) * 0.05 : 0), r.body.z);
  const want = (GESTURE[gesture] || GESTURE.rest)(t + u.seed, pace); if (walk && gesture === "rest") { want[2] = step * 0.7; want[3] = -step * 0.7; }
  for (let i = 0; i < 4; i += 1) { u.armsV[i] += ((want[i] - u.arms[i]) * 190 - u.armsV[i] * 17) * dt; u.arms[i] += u.armsV[i] * dt; }
  // Antennae and horns trail behind the movement of the whole figure.
  const x = m.position.x, drift = u.was === null ? 0 : (x - u.was) / max(dt, 0.008); u.was = x; u.earsV += ((-u.leanV * 0.16 - max(-1, min(1, drift)) * 0.12 - u.ears) * 130 - u.earsV * 6) * dt; u.ears = max(-0.6, min(0.6, u.ears + u.earsV * dt));
  const beat = (t * 0.27 + u.seed * 0.37) % 1, blink = beat > 0.95 ? 1 - abs((beat - 0.975) / 0.025) : 0;
  // The face glides to the new feeling; the lips are much quicker, they have words to say.
  const face = u.face ||= F, quick = ease(11); if (face !== F) { NUMS.forEach((k) => { face[k] += (F[k] - face[k]) * quick; }); FACES.mouths.forEach((k) => { face.mouth[k] += (F.mouth[k] - face.mouth[k]) * quick; }); }
  const words = talk === true ? "la la bo la mi la e la" : talk || null; if (words !== u.said) { u.said = words; u.saidAt = t; u.track = words && speech(words); }
  let at = t - u.saidAt, now = null; if (u.track) { if (talk === true) at %= u.track.end; now = u.track.keys.find(([a, b]) => at >= a && at < b); }
  let voice = 0; for (const n of ["a", "e", "o", "u", "m"]) { const v = u.lips[n] || 0; u.lips[n] = v + ((now && now[2] === n ? now[3] : 0) - v) * ease(34); voice += u.lips[n]; }
  const keep = 1 - min(1, voice); u.mouth.forEach((o) => { for (let i = 1; i < FACES.mouths.length; i += 1) o.morphTargetInfluences[i - 1] = face.mouth[FACES.mouths[i]] * keep + (u.lips[FACES.mouths[i]] || 0) / max(1, voice); });
  if (face.shake > 0.05) { p.body.rotation.z += sin(t * 41) * 0.018 * face.shake; p.body.position.y += abs(sin(t * 17)) * 0.014 * face.shake; }
  for (const s of ["l", "r"]) {
    const k = s === "l" ? -1 : 1, i = k < 0 ? 0 : 1, a = u.arms[i], sw = u.arms[i + 2], at = r[`foot_${s}`];
    p[`arm_${s}`]?.rotation.set(sw, 0, a * k); p[`hand_${s}`]?.rotation.set(-sw * 0.5, 0, -a * k * 0.8); p[`ear_${s}`]?.rotation.set(0, 0, u.ears);
    if (at) { p[`foot_${s}`].position.set(at.x, at.y + air * 0.93 + (walk ? max(0, roll * k) * 0.1 : 0), at.z + (gesture === "fly" ? -0.18 : 0)); p[`foot_${s}`].rotation.x = walk ? step * k * 0.75 : gesture === "fly" ? 0.9 : air ? 0.4 : 0; }
    const S = s.toUpperCase(), up = min(1.02, max(face.up + face[`up${S}`], blink)), lo = min(1, max(face.lo + face[`lo${S}`], blink * 0.66)), open = face.wide * (1 - blink);
    if (p[`lid_${s}`]) { p[`lid_${s}`].rotation.x = (-12 + 127 * up) * RAD; p[`under_${s}`].rotation.x = -(-12 + 116 * lo) * RAD; roll_(p[`lids_${s}`], u.turn[`lids_${s}`], face.tilt * k * 0.8); }
    p[`eye_${s}`]?.scale.set(1 + open * 0.07, 1 + open * 0.1, 1 + open * 0.05); const c = 1 + 0.4 * face.blush; p[`cheek_${s}`]?.scale.set(c, c, 1 + 0.5 * face.blush);
    const e = p[`pupil_${s}`], w = t * 13 + i * 2.4, gx = dizzy ? cos(w) : max(-1, min(1, gaze.x + face.gx * 0.7)), gy = dizzy ? sin(w) : max(-1, min(1, gaze.y + face.gy * 0.7)); if (e) { const o = r[`pupil_${s}`]; e.position.set(o.x + gx * 0.045, o.y + gy * 0.05, o.z - abs(gx) * 0.012 - abs(gy) * 0.01); e.scale.set(face.pupil, face.pupil, 1); }
    const b = p[`brow_${s}`], lift = face.brow + face[`brow${S}`]; if (b) { const o = r[`brow_${s}`]; b.position.set(o.x, o.y + lift * 0.055 - blink * 0.02, o.z - lift * 0.022); roll_(b, u.turn[`brow_${s}`], face.frown * 0.42 * k); }
  }
}
/** A jump of its own accord, `h` high. */
export const jump = (m, h = 0.5) => { const u = m.userData; u.hop = 0.001; u.hopH = h; u.squashV = 3; };
/** A knock: negative squashes, positive stretches. */
export const kick = (m, v = -4) => { m.userData.squashV += v; };
