// The plan of the village: a round square with the tall tree in the middle and eight places around it.
// Heading h points along (sin h, cos h) on the ground, so a person facing +z has heading 0.
export const EDGE = 36, RING = 9.5;
/** Every place keeps one colour of the village and one thing Hugo Studio stands for. */
export const PLACES = [
  { id: "hugo-one", x: -24, z: -3, tone: "#22d3c5", shop: true },
  { id: "hugo-story", x: 0, z: -26, tone: "#a77bff", shop: true },
  { id: "hugo-flow-plus", x: 24, z: -3, tone: "#ff9a4a", shop: true },
  { id: "market", x: 16.5, z: 18, tone: "#4fd68a", r: 6 },
  { id: "works", x: -16.5, z: 18, tone: "#ffc94d", r: 6.2 },
  { id: "pond", x: 18, z: -21, tone: "#5fb4ff", r: 6.4 },
  { id: "fire", x: -18, z: -21, tone: "#ff5f62", r: 5 },
  { id: "cinema", x: 22.4, z: 7.3, tone: "#ff9ad5", r: 5 },
].map((p) => ({ ...p, turn: Math.atan2(-p.x, -p.z) })); // its front looks at the tree
export const placeOf = (id) => PLACES.find((p) => p.id === id);
export const ROOM = { w: 5.4, d: 7 }; // half width, half depth of a shop

/** Point (lx, lz) in front of something turned by `turn` → where it is in the village; and back. */
export const out = (p, lx, lz) => { const c = Math.cos(p.turn), s = Math.sin(p.turn); return [p.x + lx * c + lz * s, p.z - lx * s + lz * c]; };
export const into = (p, x, z) => { const c = Math.cos(p.turn), s = Math.sin(p.turn), dx = x - p.x, dz = z - p.z; return [dx * c - dz * s, dx * s + dz * c]; };
/** i-th of n things standing in an arc around the far side of a place, all facing its middle. */
export function arc(p, i, n, r, spread = 1.95) {
  const a = p.turn + Math.PI + (n > 1 ? (i / (n - 1) - 0.5) * 2 * spread : 0);
  return { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r, turn: a + Math.PI };
}
export const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)); // b as the closest equal angle to a
/** Where to stand for a place: at a shop's door, or a little way inside an open one. */
export const door = (id) => { const p = placeOf(id); return p ? out(p, 0, p.shop ? ROOM.d + 1.5 : p.r - 2.4) : [0, 8]; };
/** A walk between two points that goes round the tree instead of through it. */
export function route(x, z, tx, tz) {
  const list = [], a = Math.atan2(x, z), b = near(a, Math.atan2(tx, tz)), gap = b - a;
  if (Math.hypot(tx - x, tz - z) > 9 && Math.abs(gap) > 0.35) { const n = Math.ceil(Math.abs(gap) / 0.45); for (let i = 0; i <= n; i += 1) { const q = a + (gap * i) / n; list.push([Math.sin(q) * RING, Math.cos(q) * RING]); } }
  return [...list, [tx, tz]];
}
/** Pushes a round body out of everything solid and keeps it inside `edge`: a radius, or a function for a wider world. solids: { x, z, r } or { x, z, turn, w, d }. */
export function collide(solids, x, z, size, edge = EDGE) {
  let px = x, pz = z;
  for (const q of solids) {
    if (q.r) { const dx = px - q.x, dz = pz - q.z, far = Math.hypot(dx, dz) || 0.001, min = q.r + size; if (far < min) { px = q.x + (dx / far) * min; pz = q.z + (dz / far) * min; } continue; }
    const [lx, lz] = into(q, px, pz), ox = q.w + size - Math.abs(lx), oz = q.d + size - Math.abs(lz);
    if (ox > 0 && oz > 0) [px, pz] = ox < oz ? out(q, Math.sign(lx || 1) * (q.w + size), lz) : out(q, lx, Math.sign(lz || 1) * (q.d + size));
  }
  if (typeof edge === "function") return edge(px, pz); const far = Math.hypot(px, pz); if (far > edge) { px *= edge / far; pz *= edge / far; }
  return [px, pz];
}
/** Nobody walks through anybody. bodies: { q: who (x, z), r, w: how easily they give way, 0 = never }. Two who meet both step to their right, so nobody gets stuck head-on. */
export function part(bodies, solids, edge) {
  for (let i = 0; i < bodies.length; i += 1) for (let j = i + 1; j < bodies.length; j += 1) {
    const a = bodies[i], b = bodies[j], all = a.w + b.w, min = a.r + b.r, dx = b.q.x - a.q.x, dz = b.q.z - a.q.z; if (!all || Math.abs(dx) > min || Math.abs(dz) > min) continue; const far = Math.hypot(dx, dz); if (far >= min) continue;
    const nx = far > 0.001 ? dx / far : Math.sin(i), nz = far > 0.001 ? dz / far : Math.cos(i), gap = (min - far) / all; for (const [o, k] of [[a, -a.w * gap], [b, b.w * gap]]) if (o.w) { o.q.x += (nx - nz * 0.3) * k; o.q.z += (nz + nx * 0.3) * k; o.moved = true; }
  }
  for (const o of bodies) if (o.moved) { [o.q.x, o.q.z] = collide(solids, o.q.x, o.q.z, 0.3, edge); o.moved = false; }
}
