// The plan of the Christmas city: south of the village, down one long street. Only computers get it.
import { near, out } from "../world";

export const CITY = { x: 0, z: 112, r: 37 }, STREET = { x: 6.2, from: 30, to: 80 };
const PI = Math.PI;
/** Heading a (degrees, 0 = far south, 180 = back to the village) and distance from the middle of the city. The thing standing there looks at the middle. */
export const at = (deg, r) => { const a = (deg / 180) * PI; return { x: CITY.x + Math.sin(a) * r, z: CITY.z + Math.cos(a) * r, turn: a + PI }; };

/** The eight games. `medal`: the scores for bronze, silver and gold. */
export const GAMES = [
  { id: "sled", deg: -150, r: 25, tone: "#ff5f62", flag: ["#ba0c2f", "#ffffff", "#00205b"], medal: [6, 9, 12], timed: true },
  { id: "lads", deg: 150, r: 25, tone: "#5fb4ff", flag: ["#02529c", "#ffffff", "#dc1e35"], medal: [6, 10, 13], timed: true },
  { id: "kubb", deg: 118, r: 27, tone: "#ffd23f", flag: ["#006aa7", "#fecc02", "#006aa7"], medal: [3, 5, 6] },
  { id: "tug", deg: -118, r: 26, tone: "#ff8a3c", flag: ["#da251d", "#ffdd00", "#da251d"], medal: [1, 2, 3] },
  { id: "pinata", deg: 84, r: 26, tone: "#ff6fb5", flag: ["#006847", "#ffffff", "#ce1126"], medal: [8, 14, 20], timed: true },
  { id: "almond", deg: -84, r: 26, tone: "#ff7f7f", flag: ["#c8102e", "#ffffff", "#c8102e"], medal: [3, 5, 7] },
  { id: "ski", deg: 48, r: 28, tone: "#4fd6c8", flag: ["#ba0c2f", "#ffffff", "#00205b"], medal: [120, 200, 280] },
  { id: "dash", deg: -48, r: 28, tone: "#8fd0ff", flag: ["#ffffff", "#003580", "#ffffff"], medal: [1, 35, 60], timed: true },
].map((g) => ({ ...g, ...at(g.deg, g.r) }));
export const gameOf = (id) => GAMES.find((g) => g.id === id);
export const medalOf = (id, score) => gameOf(id).medal.filter((m) => score >= m).length; // 0 none, 1 bronze, 2 silver, 3 gold
/** Other places worth a visit. */
export const SPOTS = [{ id: "goat", ...at(0, 0), r: 4 }, { id: "calendar", ...at(20, 27), r: 3 }, { id: "wardrobe", ...at(-20, 27), r: 3 }, { id: "church", ...at(0, 35), r: 4 }];
export const spotOf = (id) => SPOTS.find((p) => p.id === id) || gameOf(id);
export const doorOf = (id) => { const p = spotOf(id); return id === "goat" ? [p.x, p.z - 7.5] : out(p, 0, 3.4); };

/** Where feet may go: the village square, the street, the city. Outside, the nearest edge of the three. */
export function land(x, z) {
  const v = Math.hypot(x, z); if (v <= 36) return [x, z];
  if (Math.abs(x) <= STREET.x && z >= STREET.from && z <= STREET.to) return [x, z];
  const dz = z - CITY.z, c = Math.hypot(x, dz); if (c <= CITY.r) return [x, z];
  const to = [[(x / v) * 36, (z / v) * 36], [Math.max(-STREET.x, Math.min(STREET.x, x)), Math.max(STREET.from, Math.min(STREET.to, z))], [(x / c) * CITY.r, CITY.z + (dz / c) * CITY.r]];
  return to.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a));
}
/** How far a point is outside the open ground; hills begin there. */
export const outside = (x, z) => { const [a, b] = land(x, z); return Math.hypot(a - x, b - z); };
/** A walk from anywhere to anywhere: along the street between village and city, round whatever stands in the middle. */
export function tour(x, z, tx, tz, inVillage) {
  const south = (q) => q > 55, ring = (ax, az, bx, bz) => { const list = [], a = Math.atan2(ax, az - CITY.z), b = near(a, Math.atan2(bx, bz - CITY.z)), n = Math.ceil(Math.abs(b - a) / 0.45); if (Math.hypot(bx - ax, bz - az) > 10) for (let i = 0; i <= n; i += 1) { const q = a + ((b - a) * i) / Math.max(1, n); list.push([Math.sin(q) * 13, CITY.z + Math.cos(q) * 13]); } return [...list, [bx, bz]]; };
  if (!south(z) && !south(tz)) return inVillage(x, z, tx, tz);
  if (south(z) && south(tz)) return ring(x, z, tx, tz);
  return south(tz) ? [...inVillage(x, z, 0, 25), [0, 33], [0, 78], ...ring(0, 88, tx, tz)] : [...ring(x, z, 0, 88), [0, 78], [0, 33], [0, 25], ...inVillage(0, 25, tx, tz)];
}
