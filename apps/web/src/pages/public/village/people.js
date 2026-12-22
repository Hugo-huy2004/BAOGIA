// Everyone in the village: toy-like people with big readable faces, built from round shapes and moved by hand.
import * as THREE from "three";
import { ball, box, merge, paint, star, tube } from "./models";

const torus = (r, t, x, y, z, color, arcs = Math.PI * 2) => paint(new THREE.TorusGeometry(r, t, 8, 24, arcs).rotateX(Math.PI / 2).translate(x, y, z), color);
const R = 0.34; // head
/** A stocking cap in one piece: a round tube along a bent line that grows thinner towards its tip. */
export function sock(line, from, to, color, n = 26, m = 20) {
  const path = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(path, n, 1, m), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= n; i += 1) { path.getPointAt(i / n, c); const r = to + (from - to) * (1 - i / n) ** 1.2; for (let j = 0; j <= m; j += 1) { const k = i * (m + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return paint(g, color);
}
const HATS = {
  beanie: (a, b) => [paint(new THREE.SphereGeometry(R + 0.03, 22, 12, 0, 7, 0, Math.PI * 0.45).translate(0, 0.06, -0.02), a), torus(R + 0.005, 0.07, 0, 0.12, -0.015, b), torus(R + 0.022, 0.014, 0, 0.2, -0.018, "#ffe0a3"), torus(R - 0.012, 0.013, 0, 0.27, -0.018, "#ffe0a3")],
  santa: (a, b) => [sock([[0, 0.08, -0.015], [0, 0.34, -0.035], [0.07, 0.56, -0.07], [0.27, 0.66, -0.11], [0.45, 0.52, -0.12], [0.5, 0.3, -0.1]], R + 0.04, 0.045, a), ball(0.105, 0.5, 0.23, -0.1, b), torus(R + 0.005, 0.095, 0, 0.13, -0.015, b)],
  muffs: (a, b) => [paint(new THREE.TorusGeometry(R + 0.045, 0.032, 8, 22, Math.PI).translate(0, 0.02, -0.02), b), ball(0.13, -R - 0.03, -0.02, -0.02, a), ball(0.13, R + 0.03, -0.02, -0.02, a)],
  hood: (a, b) => [paint(new THREE.SphereGeometry(R + 0.07, 22, 16).scale(1, 1.05, 0.95).translate(0, 0.02, -0.12), a), paint(new THREE.TorusGeometry(R + 0.03, 0.085, 9, 26).scale(1, 1.06, 1).translate(0, 0.02, 0.09), b)],
  top: (a, b) => [tube(0.24, 0.27, 0.42, 0, 0.42, -0.02, a, 20), tube(0.46, 0.46, 0.045, 0, 0.2, -0.02, a, 24), tube(0.275, 0.28, 0.09, 0, 0.28, -0.02, b, 20)],
  guard: (a, b) => [tube(0.31, 0.32, 0.52, 0, 0.4, -0.02, a, 22), torus(0.325, 0.035, 0, 0.17, -0.02, b), torus(0.315, 0.03, 0, 0.64, -0.02, b), ball(0.07, 0, 0.46, 0.3, b), paint(new THREE.CapsuleGeometry(0.05, 0.2, 5, 10).translate(0, 0.76, 0.12), "#e2434f"), paint(new THREE.CylinderGeometry(0.3, 0.34, 0.03, 20, 1, false, -0.9, 1.8).translate(0, 0.165, 0.08), "#1b1626")],
  elf: (a, b) => [paint(new THREE.ConeGeometry(R + 0.02, 0.62, 20).translate(0, 0.42, -0.02), a), ball(0.075, 0, 0.75, -0.02, "#ffcf5a"), torus(R, 0.06, 0, 0.13, -0.015, b), ...[-1, 1].map((k) => paint(new THREE.ConeGeometry(0.08, 0.26, 10).rotateZ(-k * 1.35).translate(k * 0.42, 0.02, -0.02), "#f7d3b2"))],
  non: (a, b) => [paint(new THREE.ConeGeometry(0.66, 0.42, 26).translate(0, 0.33, -0.02), a), paint(new THREE.TorusGeometry(0.655, 0.018, 6, 30).rotateX(Math.PI / 2).translate(0, 0.125, -0.02), b), ...[0.24, 0.42].map((r) => paint(new THREE.TorusGeometry(r + 0.012, 0.007, 5, 26).rotateX(Math.PI / 2).translate(0, 0.54 - r * 0.636, -0.02), "#d9b978"))],
  cap: (a, b) => [paint(new THREE.SphereGeometry(R + 0.05, 22, 12, 0, 7, 0, Math.PI * 0.5).scale(1.04, 0.62, 1.12).translate(0, 0.13, 0), a), paint(new THREE.CylinderGeometry(0.31, 0.34, 0.035, 20, 1, false, -0.95, 1.9).translate(0, 0.14, 0.12), b), torus(R + 0.012, 0.03, 0, 0.13, -0.01, b), ball(0.03, 0, 0.35, 0, b)],
  beret: (a) => [paint(new THREE.SphereGeometry(0.36, 20, 12).scale(1, 0.38, 1).rotateZ(0.22).translate(-0.06, 0.29, -0.02), a), tube(0.02, 0.02, 0.09, -0.1, 0.45, -0.02, a, 6)],
  scarf: (a, b) => [paint(new THREE.SphereGeometry(R + 0.03, 22, 14, 0, 7, 0, Math.PI * 0.55).translate(0, 0.03, -0.045), a), ball(0.07, 0, -0.27, 0.13, a), ball(0.03, 0.12, 0.27, 0.23, b), ball(0.03, -0.12, 0.27, 0.23, b), ball(0.03, 0, 0.33, 0.17, b)],
};
const HAIR = {
  short: (c) => [ball(R + 0.012, 0, 0.035, -0.045, c, 0.97)],
  bob: (c) => [ball(R + 0.02, 0, 0.03, -0.05, c, 1), ball(0.17, -0.25, -0.17, -0.05, c, 1.2), ball(0.17, 0.25, -0.17, -0.05, c, 1.2), ball(0.24, 0, -0.17, -0.17, c, 1)],
  long: (c) => [ball(R + 0.02, 0, 0.03, -0.05, c, 1), ball(0.2, 0, -0.26, -0.24, c, 1.4), ball(0.17, 0, -0.5, -0.25, c, 1.3), ball(0.1, -0.29, -0.14, 0.03, c, 1.7), ball(0.1, 0.29, -0.14, 0.03, c, 1.7)],
  bun: (c) => [ball(R + 0.012, 0, 0.035, -0.045, c, 0.97), ball(0.16, 0, 0.36, -0.16, c)],
};
/** Under a hat the hair lies flat: everything above the rim is pressed onto the head, so nothing sticks through. */
const RIM = { beanie: 0.1, santa: 0.1, elf: 0.1, top: 0.19, guard: 0.15, beret: 0.24, scarf: 0, non: 0.14, cap: 0.1 };
const flat = (list, hat) => { const rim = RIM[hat]; if (rim !== undefined) list.forEach((g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), far = Math.hypot(x, y / 0.95, z); if (y > rim && far > R - 0.012) { const k = (R - 0.012) / far; p.setXYZ(i, x * k, y * k, z * k); } } }); return list; };
const matter = new THREE.MeshLambertMaterial({ vertexColors: true });
/** look: { coat, trim, knit, hat, hair, hairTone, skin, beard, glasses, apron, size }. The visitor (hero) has finer clothes, a scarf and a pompom that swing. */
export function buildPerson(first, hero = false, shadows = false) {
  const group = new THREE.Group(), body = new THREE.Group(), empty = new THREE.BufferGeometry(); group.add(body);
  const part = (parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(empty, matter); m.position.set(x, y, z); m.castShadow = shadows; parent.add(m); return m; };
  const torso = part(body), head = part(body, 0, 1.3), eyes = part(head, 0, 0.02, 0), mouth = part(head, 0, -0.125, 0.3), arms = [-1, 1].map((s) => part(body, s * 0.25, 0.92)), legs = [-1, 1].map((s) => part(body, s * 0.125, 0.43)), tail = [];
  const pom = hero ? part(head, 0, 0.47, -0.02) : null;
  for (let i = 0, at = body; hero && i < 4; i += 1) { at = part(at, i ? 0 : 0.12, i ? -0.17 : 1, i ? 0 : -0.3); tail.push(at); }
  const held = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshLambertMaterial({ color: "#ffffff" })); held.position.y = -0.53; held.visible = false; arms[0].add(held);
  const wear = (l) => {
    const set = (m, list) => { m.geometry = merge(list); }, dark = new THREE.Color(l.coat || "#000").multiplyScalar(0.72), seam = `#${dark.getHexString()}`, long = l.lash || ["long", "bob", "bun"].includes(l.hair);
    if (l.ginger) { // a gingerbread man: flat, brown, iced
      const dough = "#b9733a", ice = "#fff6e6", flat = (r, x, y, z, c, h = 1) => paint(new THREE.SphereGeometry(r, 22, 14).scale(1, h, 0.42).translate(x, y, z), c);
      set(torso, [flat(0.4, 0, 0.72, 0, dough, 1.02), ball(0.055, 0, 0.6, 0.165, "#e2434f"), ball(0.055, 0, 0.78, 0.17, "#2fae74"), torus(0.2, 0.06, 0, 1.03, 0.01, "#e2434f"), box(0.12, 0.3, 0.05, 0.14, 0.88, 0.18, "#c5303c")]);
      set(head, [flat(0.4, 0, 0.02, 0, dough, 0.95), ...[-1, 1].flatMap((k) => [ball(0.05, k * 0.23, -0.07, 0.135, "#f0897c", 0.7)]), ...Array.from({ length: 9 }, (_, i) => ball(0.035, Math.cos(0.5 + i * 0.268) * 0.36, 0.02 + Math.sin(0.5 + i * 0.268) * 0.34, 0.08, ice, 0.8))]);
      set(eyes, [-1, 1].flatMap((k) => [ball(0.05, k * 0.13, 0, 0.16, "#2b1712", 1.25), ball(0.017, k * 0.13 + 0.016, 0.025, 0.203, "#ffffff")])); set(mouth, [paint(new THREE.TorusGeometry(0.1, 0.022, 7, 16, Math.PI).rotateZ(Math.PI).translate(0, 0.03, -0.135), ice)]);
      arms.forEach((m) => set(m, [paint(new THREE.CapsuleGeometry(0.115, 0.27, 6, 14).scale(1, 1, 0.7).translate(0, -0.17, 0), dough), torus(0.11, 0.025, 0, -0.27, 0, ice)])); legs.forEach((m) => set(m, [paint(new THREE.CapsuleGeometry(0.13, 0.22, 6, 14).scale(1, 1, 0.75).translate(0, -0.2, 0), dough), torus(0.125, 0.025, 0, -0.27, 0, ice)])); tail.forEach((m) => { m.visible = false; }); return;
    }
    set(torso, [paint(new THREE.LatheGeometry([[0, 0.36], [0.38, 0.38], [0.37, 0.5], [0.31, 0.74], [0.25, 0.94], [0.13, 1.03], [0, 1.03]].map(([x, y]) => new THREE.Vector2(x, y)), 26), l.coat), torus(0.365, 0.068, 0, 0.41, 0, l.trim), torus(0.18, 0.085, 0, 1.02, 0.01, l.knit),
      ...(l.apron ? [paint(new THREE.SphereGeometry(0.36, 18, 12, Math.PI * 0.18, Math.PI * 0.64, 0.9, 1.1).scale(1, 1, 1.02).translate(0, 0.62, 0.012), l.apron)] : [0.56, 0.71, 0.85].map((y, i) => ball(0.032, 0, y, [0.365, 0.33, 0.295][i], l.trim))),
      ...(!hero ? [box(0.17, 0.44, 0.055, 0.12, 0.8, -0.27, l.knit), box(0.175, 0.07, 0.06, 0.12, 0.62, -0.27, l.trim), torus(0.187, 0.024, 0, 1.055, 0.012, l.trim), torus(0.348, 0.02, 0, 0.6, 0, l.belt || seam), box(0.022, 0.5, 0.02, 0, 0.7, 0.332, seam).rotateX(0), ...[-1, 1].flatMap((k) => [paint(new THREE.BoxGeometry(0.13, 0.035, 0.03).rotateY(k * 0.55).translate(k * 0.2, 0.55, 0.3), seam), ball(0.012, k * 0.2, 0.535, 0.318, l.trim)]), ...(l.belt ? [box(0.09, 0.07, 0.03, 0, 0.6, 0.36, "#ffcf5a"), box(0.05, 0.035, 0.034, 0, 0.6, 0.363, l.belt)] : []),
        ...(l.fur ? [torus(0.235, 0.1, 0, 0.98, 0, l.fur), ...Array.from({ length: 5 }, (_, i) => ball(0.06, 0, 0.88 - i * 0.11, 0.3 + i * 0.022, l.fur))] : []), ...(l.patch || []).map(([a, y, c], i) => paint(new THREE.BoxGeometry(0.13, 0.12, 0.02).rotateZ(0.2 - i * 0.3).translate(0, y, 0.345 - (y - 0.5) * 0.13).rotateY(a), c)), ...(l.extra || [])] : [
        ...[0.52, 0.66, 0.8].flatMap((y, i) => { const z = [0.375, 0.345, 0.31][i]; return [paint(new THREE.CapsuleGeometry(0.02, 0.1, 4, 8).rotateZ(Math.PI / 2).translate(0, y, z + 0.02), "#7d4c30"), ...[-1, 1].map((k) => paint(new THREE.TorusGeometry(0.04, 0.009, 5, 12).scale(1.5, 0.7, 1).translate(k * 0.085, y, z), "#5b3626"))]; }),
        ...[-1, 1].flatMap((k) => [box(0.15, 0.13, 0.03, k * 0.2, 0.55, 0.3, l.coat).rotateY(0), box(0.17, 0.035, 0.05, k * 0.2, 0.62, 0.3, l.trim)]), torus(0.186, 0.03, 0, 1.06, 0.012, l.trim), torus(0.193, 0.026, 0, 0.985, 0.012, l.trim),
        paint(new THREE.TorusGeometry(0.41, 0.022, 6, 30).scale(0.8, 1, 0.92).rotateZ(-0.72).translate(0.02, 0.74, 0), "#7d4c30"), box(0.12, 0.24, 0.3, 0.42, 0.5, -0.03, "#a5683a"), box(0.135, 0.12, 0.31, 0.425, 0.58, -0.03, "#8a5230"), paint(star(0.055, 0.02).rotateY(Math.PI / 2).translate(0.5, 0.56, -0.03), "#ffcf5a")]),
      ...(l.pack ? [box(0.36, 0.42, 0.18, 0, 0.74, -0.32, l.pack), box(0.3, 0.16, 0.08, 0, 0.66, -0.43, l.trim)] : [])]);
    set(head, [ball(R, 0, 0, 0, l.skin, 0.95), ball(0.05, 0, -0.045, R - 0.005, "#e29c78"), ...[-1, 1].flatMap((s) => [ball(0.062, s * 0.2, -0.09, 0.246, "#f0897c", 0.7), ball(0.06, s * 0.33, -0.03, 0, l.skin), paint(new THREE.CapsuleGeometry(0.013, 0.07, 4, 8).rotateZ(Math.PI / 2 - s * 0.16).translate(s * 0.125, 0.135, 0.3), l.beard || l.hairTone)]),
      ...(hero ? [-1, 1].flatMap((k) => [[0.15, -0.05], [0.2, -0.035], [0.18, -0.075]].map(([x, y]) => ball(0.0085, k * x, y, 0.302 - (x - 0.15) * 0.75, "#c98058"))) : []),
      ...flat(HAIR[l.hair || "short"](l.hairTone), l.hat), ...(HATS[l.hat] ? HATS[l.hat](l.hatTone || l.knit, l.trim) : []),
      ...(l.beard ? [ball(0.2, 0, -0.24, 0.16, l.beard, 0.95), ball(0.13, -0.14, -0.17, 0.2, l.beard), ball(0.13, 0.14, -0.17, 0.2, l.beard), ball(0.075, -0.065, -0.095, 0.31, l.beard, 0.6), ball(0.075, 0.065, -0.095, 0.31, l.beard, 0.6)] : []),
      ...(!hero && !l.beard ? [paint(new THREE.TorusGeometry(0.03, 0.006, 5, 10, Math.PI * 0.8).rotateZ(Math.PI * 1.1).translate(0.075, -0.1, 0.302), "#c97f5f")] : []), ...(long ? [-1, 1].flatMap((k) => [0, 1, 2].map((i) => paint(new THREE.CapsuleGeometry(0.0065, 0.032, 3, 5).rotateZ(-k * (0.5 + i * 0.4)).translate(k * (0.148 + i * 0.012), 0.062 - i * 0.017, 0.316 - i * 0.004), "#1b1626"))) : []), ...(l.old ? [-1, 1].flatMap((k) => [0, 1].map((i) => paint(new THREE.CapsuleGeometry(0.005, 0.045, 3, 5).rotateZ(Math.PI / 2 + k * (0.3 - i * 0.6)).translate(k * 0.225, 0.02 - i * 0.03, 0.262), "#c98a68"))) : []),
      ...(l.moustache ? [-1, 1].map((k) => paint(new THREE.SphereGeometry(0.06, 12, 8).scale(1.5, 0.6, 0.7).rotateZ(-k * 0.3).translate(k * 0.075, -0.1, 0.32), l.moustache)) : []), ...(l.dust ? [[-0.2, -0.13], [0.16, 0.08]].map(([x, y]) => ball(0.02, x, y, 0.29 - Math.abs(x) * 0.15, "#a98a78", 0.7)) : []), ...(l.face || []),
      ...(l.glasses ? [...[-1, 1].map((s) => paint(new THREE.TorusGeometry(0.085, 0.014, 8, 22).translate(s * 0.125, 0.02, 0.335), "#2a2440")), box(0.08, 0.016, 0.016, 0, 0.03, 0.345, "#2a2440")] : [])]);
    set(eyes, [-1, 1].flatMap((s) => [paint(new THREE.SphereGeometry(0.047, 14, 12).scale(0.92, 1.4, 0.5).translate(s * 0.125, 0, 0.308), "#1b1626"), ball(0.017, s * 0.125 + 0.017, 0.026, 0.334, "#ffffff"), ball(0.008, s * 0.125 - 0.014, -0.024, 0.333, "#cfd8ff")]));
    set(mouth, [paint(new THREE.TorusGeometry(0.052, 0.012, 8, 18, Math.PI).rotateZ(Math.PI).translate(0, 0.022, 0.024), "#8e2f38")]);
    arms.forEach((m, i) => set(m, [paint(new THREE.CapsuleGeometry(0.095, 0.25, 6, 14).translate(0, -0.17, 0), l.coat), torus(0.092, 0.038, 0, -0.33, 0, l.trim), ball(0.108, 0, -0.43, 0, l.knit), paint(new THREE.CapsuleGeometry(0.036, 0.05, 4, 8).rotateX(-0.6).translate(0, -0.4, 0.105), l.knit), torus(0.098, 0.018, 0, -0.375, 0, l.trim), ...(l.hold?.[i] || [])]));
    legs.forEach((m) => set(m, [tube(0.1, 0.1, 0.3, 0, -0.12, 0, "#33415f"), torus(0.105, 0.04, 0, -0.2, 0, l.trim), tube(0.115, 0.12, 0.17, 0, -0.29, 0, "#633a26"), paint(new THREE.SphereGeometry(0.128, 14, 10).scale(1, 0.62, 1.45).translate(0, -0.36, 0.06), "#633a26"), paint(new THREE.CylinderGeometry(0.118, 0.118, 0.03, 18).scale(1, 1, 1.4).translate(0, -0.42, 0.06), "#2f1d15")]));
    tail.forEach((m, i) => set(m, [box(0.17, 0.19, 0.055, 0, -0.085, 0, i % 2 ? l.trim : l.knit)])); group.scale.setScalar(l.size || 1);
  };
  wear(first); if (pom) pom.geometry = merge([ball(0.125, 0, 0.02, 0, first.trim), ...Array.from({ length: 12 }, (_, i) => ball(0.05, Math.cos(i * 2.4) * 0.095, 0.02 + (((i * 5) % 12) / 12 - 0.5) * 0.17, Math.sin(i * 2.4) * 0.095, first.trim))]);
  const s = { walk: Math.random() * 6, pace: 0, up: 0, vy: 0, throwing: 0, cheer: 0, bend: 0, blink: 1 + Math.random() * 3, turn: 0, wave: 0, lean: 0, roll: 0, was: 0, sway: [0, 0], cloth: [0, 0, 0, 0].map(() => ({ a: 0.1, w: 0 })) };
  return {
    group, arms, s, wear, get height() { return s.up; },
    jump() { if (s.up > 0) return false; s.vy = 4.9; s.up = 0.001; return true; }, toss() { s.throwing = 1; held.visible = true; }, cheer(k = 1.6) { s.cheer = k; }, wave() { s.wave = 2.2; }, hurt() { s.bend = 1.4; },
    /** v: speed, face: heading, slide 0..1: skating pose, talk: mouth moves. Returns true on the beat of a footstep. */
    step(dt, t, v, face, { slide = 0, talk = false, lift = 0, sit = 0, gust = 0, fly = false, ride = 0 } = {}) {
      const before = Math.floor(s.walk / Math.PI); s.pace += (Math.min(1, v / 4.4) * (1 - slide * 0.75) - s.pace) * Math.min(1, dt * 9); s.walk += v > 0.12 ? dt * Math.min(15, 3 + v * 2.3) * (1 - slide * 0.7) : 0;
      const twist = Math.atan2(Math.sin(face - s.turn), Math.cos(face - s.turn)) * Math.min(1, dt * 11), rush = Math.max(-1, Math.min(1, (v - s.was) / dt / 26)), calm = Math.min(1, dt * 7); s.was = v; s.turn += twist; group.rotation.y = s.turn; s.lean += (rush - s.lean) * calm; s.roll += (Math.max(-1, Math.min(1, (twist / dt) * v * 0.03)) - s.roll) * calm; // weight: into a start, back in a stop, inwards in a bend
      if (s.up > 0) { s.vy -= 12.5 * dt; s.up += s.vy * dt; if (s.up <= 0) { s.up = 0; s.vy = 0; s.bend = 1; } }
      s.bend *= Math.exp(-dt * 8); s.throwing = Math.max(0, s.throwing - dt * 2.6); if (s.throwing < 0.5) held.visible = false; s.cheer = Math.max(0, s.cheer - dt); s.wave = Math.max(0, s.wave - dt);
      const w = Math.sin(s.walk), air = s.up > 0 || fly ? 1 : 0, p = s.pace, breath = Math.sin(t * 2.1 + s.blink) * 0.007;
      body.position.y = Math.abs(Math.cos(s.walk)) * 0.07 * p - s.bend * 0.09 + breath - sit * 0.26; body.scale.y = 1 - s.bend * 0.14 + breath; body.rotation.set(p * 0.13 + slide * 0.16 + s.lean * 0.24, 0, w * 0.05 * p - s.roll * 0.2 + slide * Math.sin(t * 2.2) * 0.12);
      legs.forEach((leg, i) => { const k = i ? -1 : 1; leg.rotation.x = sit ? -1.35 : air ? (i ? 0.75 : -0.45) : w * k * 0.95 * p + slide * k * Math.sin(t * 2.2) * 0.35; leg.position.y = 0.43 + Math.max(0, Math.cos(s.walk) * k) * 0.08 * p; });
      const happy = Math.min(1, s.cheer * 3); arms.forEach((arm, i) => { const k = i ? 1 : -1; arm.rotation.x = (air ? -1.1 : w * k * 0.9 * p) * (1 - happy); arm.rotation.z = k * (0.26 + air * 0.85 + slide * 0.7 + happy * (2.2 + Math.sin(t * 14) * 0.25)); });
      if (s.wave > 0) { arms[1].rotation.set(0, 0, 2.55 + Math.sin(t * 11) * 0.35); } if (lift) arms[0].rotation.set(-1.15 * lift + p * w * 0.1, 0, -0.3); if (s.throwing > 0) arms[0].rotation.set(s.throwing > 0.5 ? -2.7 + (1 - s.throwing) * 1.2 : -2.1 + (0.5 - s.throwing) * 4, 0, -0.25);
      // On an animal: astride the saddle, a leg on either side, hands on the reins
      legs.forEach((leg, i) => { const k = i ? 1 : -1; leg.position.x = k * (ride ? 0.29 : 0.125); leg.rotation.z = ride ? k * 0.2 : 0; if (ride) { leg.position.y = 0.46; leg.rotation.x = -0.42 + Math.sin(t * 7) * 0.05 * p; } }); if (ride && !happy && s.wave <= 0) arms.forEach((arm, i) => arm.rotation.set(-1.05 + Math.sin(t * 7) * 0.06 * p, 0, (i ? -1 : 1) * 0.12));
      if (talk) { arms[1].rotation.x = -0.75 + Math.sin(t * 3.1) * 0.3; arms[1].rotation.z = 0.35 + Math.sin(t * 2.3) * 0.15; }
      head.rotation.set(-p * 0.12 + Math.sin(t * 0.9 + s.blink) * 0.03 + (talk ? Math.sin(t * 5) * 0.045 : 0), Math.sin(t * 0.5 + s.blink) * 0.2 * (1 - p) * (talk ? 0.3 : 1), Math.sin(t * 0.7) * 0.04);
      const close = (t * 0.31 + s.blink) % 1; eyes.scale.y = happy ? 0.3 : close > 0.955 ? 0.08 : 1; mouth.scale.set(1, talk ? 0.35 + Math.abs(Math.sin(t * 13) * Math.sin(t * 4.7)) * 1.25 : happy ? 1.5 : 1, 1);
      // The scarf hangs, lags behind and flies up in a fall: four springs in a row
      tail.forEach((q, i) => { const c = s.cloth[i], to = (i ? 0.02 : 0.12) + p * (0.5 - i * 0.12) + Math.max(-0.4, Math.min(0.5, -s.vy * 0.09)) + s.lean * 0.3 + gust * (0.2 + Math.sin(t * 7 - i * 1.1) * 0.12); c.w += ((to - c.a) * (90 - i * 12) - c.w * 7) * dt; c.a += c.w * dt; q.rotation.x = c.a; q.rotation.z = -s.roll * 0.35 + Math.sin(t * 2 - i) * 0.03; });
      if (pom) { const to = -s.lean * 0.7 - p * 0.12 + s.vy * 0.05; s.sway[1] += ((to - s.sway[0]) * 190 - s.sway[1] * 8) * dt; s.sway[0] += s.sway[1] * dt; pom.rotation.x = s.sway[0]; pom.position.z = -0.02 + s.sway[0] * 0.09; pom.position.y = 0.47 - Math.abs(s.sway[0]) * 0.03; }
      group.position.y = s.up * (first.size || 1);
      return !air && p > 0.15 && slide < 0.5 && Math.floor(s.walk / Math.PI) !== before;
    },
  };
}

/** The village dog. */
export function buildDog() {
  const group = new THREE.Group(), black = "#2c2735", add = (list, x, y, z, parent = group) => { const m = new THREE.Mesh(merge(list), matter); m.position.set(x, y, z); parent.add(m); return m; };
  const body = add([paint(new THREE.CapsuleGeometry(0.17, 0.34, 8, 16).rotateX(Math.PI / 2), black), ball(0.13, 0, -0.03, 0.22, "#f3e9dc"), torus(0.15, 0.035, 0, 0.08, 0.27, "#e2434f"), ball(0.035, 0, -0.03, 0.42, "#ffcf5a")], 0, 0.42, 0);
  const head = add([ball(0.19, 0, 0, 0, black), ball(0.105, 0, -0.05, 0.15, "#f3e9dc", 0.8), ball(0.04, 0, -0.01, 0.25, "#141018"), ...[-1, 1].flatMap((s) => [ball(0.03, s * 0.075, 0.045, 0.165, "#ffffff", 1.2), ball(0.02, s * 0.075, 0.045, 0.185, "#141018", 1.3), paint(new THREE.SphereGeometry(0.075, 10, 8).scale(0.6, 1.5, 0.8).rotateZ(s * 0.35).translate(s * 0.17, 0.05, -0.02), "#1d1926")]), box(0.05, 0.07, 0.02, 0, -0.12, 0.2, "#f2808c")], 0, 0.22, 0.34, body);
  const wag = add([paint(new THREE.CapsuleGeometry(0.035, 0.2, 5, 8).translate(0, 0.12, 0), black), ball(0.05, 0, 0.25, 0, "#f3e9dc")], 0, 0.1, -0.32, body), legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => add([tube(0.045, 0.04, 0.26, 0, -0.12, 0, black, 8), ball(0.055, 0, -0.26, 0.02, "#f3e9dc", 0.7)], a * 0.1, 0.3, b * 0.2));
  const s = { walk: 0, turn: 0, joy: 0 };
  return { group, s, step(dt, t, v, face) { s.joy = Math.max(0, s.joy - dt); s.walk += dt * (v > 0.1 ? 5 + v * 3 : 0); s.turn += Math.atan2(Math.sin(face - s.turn), Math.cos(face - s.turn)) * Math.min(1, dt * 9); group.rotation.y = s.turn; const p = Math.min(1, v / 2); legs.forEach((l, i) => { l.rotation.x = Math.sin(s.walk + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.8 * p; }); body.position.y = 0.42 + Math.abs(Math.sin(s.walk)) * 0.05 * p + (s.joy ? Math.abs(Math.sin(t * 10)) * 0.12 : 0); wag.rotation.set(-0.6, 0, Math.sin(t * (s.joy ? 24 : 9)) * 0.6); head.rotation.set(Math.sin(t * 1.3) * 0.08, Math.sin(t * 0.8) * 0.25, s.joy ? 0.25 : Math.sin(t * 0.6) * 0.1); } };
}
