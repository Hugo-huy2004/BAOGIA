// Soft toys who live in the Christmas city: two long-legged gnomes, a goose, a penguin, a duck and two mice. Sewn here from round shapes.
import * as THREE from "three";
import { ball, box, merge, paint, tube } from "../models";
import { sock } from "../people";

const ring = (r, t, x, y, z, c) => paint(new THREE.TorusGeometry(r, t, 7, 20).rotateX(Math.PI / 2).translate(x, y, z), c);
const egg = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => paint(new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z), c);
const cap = (r, l, c) => paint(new THREE.CapsuleGeometry(r, l, 5, 12), c);
const eyes = (x, y, z, r = 0.035) => [-1, 1].flatMap((k) => [ball(r, k * x, y, z, "#17131c", 1.25), ball(r * 0.36, k * x + r * 0.3, y + r * 0.5, z + r * 0.8, "#ffffff")]);
/** A leg hanging from its hip: stripes, cuff, shoe. */
const leg = (long, a, b, cuff, shoe) => merge([...Array.from({ length: 8 }, (_, i) => tube(0.075, 0.075, long / 8, 0, -((i + 0.5) * long) / 8, 0, i % 2 ? a : b, 12)), ring(0.1, 0.06, 0, -long, 0, cuff), egg(0.15, 0, -long - 0.1, 0.07, shoe, 1, 0.72, 1.4)]);
const foot = (c) => merge([egg(0.15, 0, -0.1, 0.09, c, 1.05, 0.42, 1.5)]);
const arm = (s, y, coat, hand, stripe) => { const list = stripe ? Array.from({ length: 6 }, (_, i) => tube(0.08, 0.08, 0.065, 0, 0.13 - i * 0.065, 0, i % 2 ? stripe : coat, 10)) : [cap(0.085, 0.3, coat)]; return [...list, ball(0.1, 0, -0.27, 0, hand)].map((g) => g.rotateZ(s * 0.42).translate(s * 0.36, y, 0.02)); };

const gnome = (hat, dots, coat, a, b, shoe, bend) => ({ hip: 0.92, leg: leg(0.74, a, b, dots ? "#c9a27c" : shoe, shoe), body: [
  egg(0.38, 0, 1.16, 0, coat, 1, 0.92, 0.95), ...[-1, 1].flatMap((s) => arm(s, 1.18, coat, dots ? "#3f6b46" : "#f3ead8")), egg(0.3, 0, 1.14, 0.2, "#ffffff", 1, 1.15, 0.62), egg(0.2, 0, 0.86, 0.24, "#f7f7fb", 1, 1.2, 0.6), ...[-1, 1].map((s) => egg(0.19, s * 0.17, 1.38, 0.2, "#ffffff", 1.2, 0.72, 0.8)), egg(0.095, 0, 1.45, 0.38, "#f3b795"),
  sock([[0, 1.42, 0], [0.01, 1.85, -0.02], [bend * 0.4, 2.3, -0.03], [bend, 2.72, -0.02]], 0.36, 0.045, hat), ring(0.35, 0.05, 0, 1.47, 0, hat), ...(dots ? Array.from({ length: 30 }, (_, i) => { const y = 1.56 + (i / 30) * 0.82, r = 0.345 * (1 - (i / 30) * 0.72); return ball(0.018, Math.sin(i * 2.4) * r + bend * (i / 30) ** 2 * 0.62, y, Math.cos(i * 2.4) * r, "#fff6e0"); }) : [egg(0.1, -0.065, 1.13, 0.44, "#d2303f", 1, 1, 0.6), egg(0.1, 0.065, 1.13, 0.44, "#d2303f", 1, 1, 0.6), egg(0.085, 0, 1.05, 0.44, "#d2303f", 1, 1, 0.6)])] });
const mouse = (skirt) => { const fur = "#9a7d6d", green = "#3f7a45", tan = "#d9a272"; return { hip: 0.66, leg: leg(0.48, "#2f4a35", "#f3ead8", green, "#c98d63"), body: [
  egg(0.3, 0, 1.02, 0, green, 0.95, 1.05, 0.85), ...(skirt ? [paint(new THREE.CylinderGeometry(0.24, 0.46, 0.42, 20).translate(0, 0.72, 0), tan), ring(0.45, 0.022, 0, 0.52, 0, "#f3ead8")] : [egg(0.33, 0, 0.74, 0, tan, 1, 0.8, 0.9), ...[-1, 1].map((s) => box(0.06, 0.46, 0.03, s * 0.14, 1.03, 0.27, tan)), ...[-1, 1].map((s) => ball(0.03, s * 0.14, 0.95, 0.3, "#fff1d6"))]),
  ...[-1, 1].flatMap((s) => arm(s, 1.06, "#2f4a35", green, "#f3ead8")), ring(0.2, 0.085, 0, 1.3, 0.01, skirt ? "#e2434f" : "#f2b632"), ...(skirt ? [box(0.13, 0.36, 0.06, -0.12, 1.1, 0.28, "#e2434f"), ball(0.035, 0.06, 1.08, 0.27, "#fff1d6"), ball(0.035, 0.06, 0.95, 0.27, "#fff1d6")] : []),
  egg(0.27, 0, 1.54, 0.02, fur, 1, 0.95, 1.05), egg(0.16, 0, 1.47, 0.24, "#b0937f", 0.9, 0.8, 1.25), ball(0.05, 0, 1.5, 0.44, "#2b1c22"), ...eyes(0.12, 1.6, 0.25), ...[-1, 1].flatMap((s) => [egg(0.2, s * 0.35, 1.68, -0.04, fur, 1, 1, 0.3), egg(0.14, s * 0.35, 1.68, 0.015, "#e79a94", 1, 1, 0.25), ...[0, 1].map((i) => box(0.2, 0.008, 0.008, s * 0.2, 1.46 + i * 0.05, 0.37, "#5b463d").rotateZ(0))]),
  sock([[0, 1.68, -0.02], [0, 1.95, -0.05], [-0.12, 2.16, -0.06], [-0.34, 2.1, -0.04]], 0.24, 0.05, green), ring(0.225, 0.05, 0, 1.72, -0.02, "#f3ead8")] }; };

const TOYS = {
  tomte: () => gnome("#d92f45", false, "#6f7f9a", "#55637d", "#7d8ca6", "#c02a3d", 0.2),
  nisse: () => gnome("#4f8a4c", true, "#dd3146", "#e2434f", "#ffffff", "#33384c", -0.16),
  mouseGirl: () => mouse(true), mouseBoy: () => mouse(false),
  goose: () => ({ hip: 0.2, leg: foot("#e88a3a"), body: [egg(0.42, 0, 0.62, -0.06, "#fbf6ea", 0.92, 0.98, 1.1), egg(0.2, 0, 0.72, -0.5, "#ffffff", 1, 0.7, 1.1), ...[-1, 1].map((s) => egg(0.26, s * 0.38, 0.68, -0.08, "#ffffff", 0.35, 0.95, 1.15)), cap(0.14, 0.4, "#fbf6ea").translate(0, 1.2, 0.06), egg(0.21, 0, 1.52, 0.1, "#ffffff"), egg(0.14, 0, 1.47, 0.32, "#e88a3a", 0.85, 0.75, 1.35), ...eyes(0.13, 1.57, 0.25), paint(new THREE.ConeGeometry(0.16, 0.5, 18).translate(0, 1.92, 0.05), "#e2434f"), ring(0.15, 0.04, 0, 1.69, 0.06, "#ffffff"), ball(0.05, 0, 2.18, 0.05, "#ffffff"), ring(0.17, 0.075, 0, 1.12, 0.05, "#d92f45"), box(0.13, 0.42, 0.06, 0.12, 0.9, 0.32, "#d92f45"), box(0.12, 0.34, 0.06, -0.04, 0.93, 0.34, "#b9243a")] }),
  penguin: () => ({ hip: 0.2, leg: foot("#eb9a55"), body: [egg(0.44, 0, 0.64, 0, "#6f7f9c", 0.95, 1.1, 0.9), egg(0.36, 0, 0.6, 0.13, "#ffffff", 0.88, 1.08, 0.8), ...[-1, 1].map((s) => egg(0.15, s * 0.44, 0.68, 0.02, "#6f7f9c", 0.55, 1.9, 0.9)), egg(0.33, 0, 1.3, 0, "#6f7f9c"), ...[-1, 1].map((s) => egg(0.18, s * 0.12, 1.28, 0.18, "#ffffff", 1, 1.05, 0.75)), egg(0.07, 0, 1.24, 0.34, "#eb9a55", 1.2, 0.7, 1.4), ...eyes(0.12, 1.36, 0.29), paint(new THREE.TorusGeometry(0.36, 0.04, 8, 22, Math.PI).translate(0, 1.32, 0), "#d92f45"), ...[-1, 1].map((s) => egg(0.16, s * 0.37, 1.28, 0, "#c79a6c", 0.7, 1, 1)), ring(0.25, 0.07, 0, 1.03, 0.02, "#38b6e0")] }),
  duck: () => ({ hip: 0.18, leg: foot("#f2a93b"), body: [egg(0.38, 0, 0.5, -0.06, "#c98a54", 0.86, 0.95, 1.2), egg(0.14, 0, 0.72, -0.5, "#b67843", 0.7, 1.2, 1), ...[-1, 1].map((s) => egg(0.24, s * 0.31, 0.52, -0.1, "#b67843", 0.3, 0.75, 1.2)), paint(new THREE.CylinderGeometry(0.095, 0.2, 0.75, 16).translate(0, 1.1, 0.12), "#c98a54"), egg(0.16, 0, 1.52, 0.14, "#c98a54", 0.95, 0.95, 1.1), paint(new THREE.ConeGeometry(0.075, 0.3, 14).rotateX(Math.PI / 2).scale(1.1, 0.7, 1).translate(0, 1.48, 0.41), "#f2b04a"), ...eyes(0.105, 1.57, 0.24, 0.028), sock([[0, 1.56, 0.08], [0, 1.72, -0.04], [0, 1.62, -0.22], [0, 1.2, -0.3]], 0.17, 0.035, "#e2434f"), ball(0.055, 0, 1.17, -0.3, "#ffffff"), ring(0.15, 0.05, 0, 0.98, 0.1, "#4fae73")] }),
};
const sewn = {};
/** A toy that can stand, walk, hop and talk. Same handles as a person of the village. */
export function buildToy(kind, material, size = 1) {
  const spec = (sewn[kind] ||= ((q) => ({ ...q, whole: merge(q.body) }))(TOYS[kind]())), group = new THREE.Group(), body = new THREE.Mesh(spec.whole, material), legs = [-1, 1].map((s) => { const m = new THREE.Mesh(spec.leg, material); m.position.set(s * 0.14, spec.hip, 0); return m; });
  group.add(body, ...legs); body.castShadow = true; group.scale.setScalar(size); const s = { up: 0, vy: 0, walk: Math.random() * 6, turn: 0, joy: 0 };
  return { group, s, arms: [], cheer(k = 1.5) { s.joy = k; }, wave() { s.joy = 1.2; }, hurt() { s.vy = 2.4; s.up = 0.001; }, jump() { if (!s.up) { s.vy = 3.4; s.up = 0.001; } }, toss() { s.joy = 0.4; },
    step(dt, t, v, face, { talk = false } = {}) {
      s.joy = Math.max(0, s.joy - dt); if (s.joy > 0 && !s.up) { s.vy = 2.3; s.up = 0.001; } if (s.up) { s.vy -= 12 * dt; s.up = Math.max(0, s.up + s.vy * dt); }
      s.turn += Math.atan2(Math.sin(face - s.turn), Math.cos(face - s.turn)) * Math.min(1, dt * 9); s.walk += v > 0.1 ? dt * (4 + v * 2.2) : 0; const p = Math.min(1, v / 2), w = Math.sin(s.walk);
      group.rotation.y = s.turn; group.position.y = s.up; legs[0].rotation.x = w * 0.75 * p; legs[1].rotation.x = -w * 0.75 * p; body.rotation.set(p * 0.06, 0, w * 0.09 * p + Math.sin(t * 1.3 + s.walk) * 0.025 + (talk ? Math.sin(t * 9) * 0.05 : 0)); body.scale.y = 1 + Math.sin(t * 2.2 + s.walk) * 0.008 + (talk ? Math.abs(Math.sin(t * 11)) * 0.03 : 0); body.position.y = Math.abs(w) * 0.05 * p;
    } };
}
