// The walk through the village, as plain numbers: d is metres from the gate, the street runs along -z.
export const SHOPS = [{ id: "hugo-one", from: 34, to: 48 }, { id: "hugo-story", from: 62, to: 76 }, { id: "hugo-flow-plus", from: 90, to: 104 }];
export const END = 197;
/** Where each chapter stands still: the visitor walks to `at`, then strolls to `till` while its card is open. `tall` is its scroll length in screens. */
export const STOPS = [
  { id: "gate", at: 3, till: 9, tall: 1.5 },
  { id: "hugo-one", at: 40, till: 42.5, tall: 2.9 },
  { id: "hugo-story", at: 68, till: 70.5, tall: 2.9 },
  { id: "hugo-flow-plus", at: 96, till: 98.5, tall: 2.9 },
  { id: "market", at: 113, till: 136, tall: 3.6 },
  { id: "works", at: 152, till: 179, tall: 3.8 },
  { id: "year", at: 191, till: END, tall: 2.6 },
];
const WALK = 0.42; // the first part of a chapter is the way there
const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** Scroll position inside chapter i (0..1) → metres. */
export function metres(i, p) {
  const stop = STOPS[i], before = i ? STOPS[i - 1].till : 0;
  return p < WALK ? before + (stop.at - before) * smooth(p / WALK) * 1 : stop.at + (stop.till - stop.at) * ((p - WALK) / (1 - WALK));
}
export const cardOpen = (i, p) => (i === 0 ? p < 0.8 : p > WALK - 0.07 && (p < 0.96 || i === STOPS.length - 1));
/** How far the street leans sideways at d. Straight through every shop door. */
const BENDS = [[0, 34, 1.7], [48, 62, -1.5], [76, 90, 1.5], [104, 146, 5], [146, 184, -1.4]];
export function sway(d) {
  for (const [a, b, size] of BENDS) if (d > a && d < b) return size * Math.sin(((d - a) / (b - a)) * Math.PI) ** 2;
  return 0;
}
export const indoors = (d) => SHOPS.reduce((most, s) => Math.max(most, smooth((d - s.from) / 1.6) * smooth((s.to - d) / 1.6)), 0);
