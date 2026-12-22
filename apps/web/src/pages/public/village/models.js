// Small toy-like building blocks. Everything is painted per vertex, so one material can draw a whole street.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const tint = new THREE.Color();
/** Gives a geometry one colour and only the attributes every other piece has, so they can be merged. */
export function paint(geometry, color) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry, n = g.attributes.position.count, c = new Float32Array(n * 3);
  tint.set(color); for (let i = 0; i < n; i += 1) c.set([tint.r, tint.g, tint.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.deleteAttribute("uv"); return g;
}
export const box = (w, h, d, x, y, z, color) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color);
/** Small balls need few faces: nobody sees the difference, a phone feels it. */
export const ball = (r, x, y, z, color, flat = 1) => paint(new THREE.SphereGeometry(r, ...(r < 0.09 ? [8, 6] : r < 0.24 ? [12, 9] : [18, 14])).scale(1, flat, 1).translate(x, y, z), color);
export const tube = (r1, r2, h, x, y, z, color, n = 14) => paint(new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y, z), color);
/** Pours parts into one mesh. Each part swells by a hair of its own (up to 1.5 cm), so two faces in the same plane never fight over a pixel. */
export const merge = (list) => {
  if (list.length > 1) list.forEach((g, i) => { const e = (i % 11) * 0.0014; if (!e) return; g.computeBoundingBox(); const { min, max } = g.boundingBox, k = ["x", "y", "z"].map((a) => (max[a] - min[a] > 0.05 ? 1 + (2 * e) / (max[a] - min[a]) : 1)), c = ["x", "y", "z"].map((a) => (max[a] + min[a]) / 2); g.translate(-c[0], -c[1], -c[2]).scale(...k).translate(...c); });
  return mergeGeometries(list);
};
export function seeded(n) { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
/** A flat outline (with holes) pulled into a slab of depth d, front face at z. */
export function slab(points, holes, depth, z, color) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  holes.forEach(([x, y, w, h, arch = 0]) => { const p = new THREE.Path(); p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.lineTo(x + w / 2, y + h - arch); if (arch) p.quadraticCurveTo(x + w / 2, y + h, x, y + h).quadraticCurveTo(x - w / 2, y + h, x - w / 2, y + h - arch); else p.lineTo(x - w / 2, y + h); p.closePath(); shape.holes.push(p); });
  return paint(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z - depth), color);
}
/** A pitched roof with a thick, soft layer of snow. Ridge along z. */
export function roof(list, w, h, depth, y, z, color) {
  const a = Math.atan2(h, w / 2), long = Math.hypot(h, w / 2) + 0.35;
  for (const side of [-1, 1]) {
    const lay = (t, up, len, tone, grow = 0) => list.push(paint(new THREE.BoxGeometry(len, t, depth + grow).translate(side * (len / 2 - 0.02), up, 0).rotateZ(-side * a).translate(0, y + h, z), tone));
    lay(0.16, 0, long, color); lay(0.2, 0.17, long - 0.06, "#eef5ff", 0.12);
    for (let i = 0; i < 6; i += 1) { const q = -depth / 2 + ((i + 0.5) / 6) * depth; list.push(ball(0.2, side * Math.cos(a) * (long - 0.08), y + h - Math.sin(a) * (long - 0.08) + 0.08, z + q, "#f7fbff", 0.7)); }
  }
  list.push(paint(new THREE.CylinderGeometry(0.16, 0.16, depth + 0.1, 10).rotateX(Math.PI / 2).translate(0, y + h + 0.22, z), "#ffffff"));
}
/** One tier of branches: every second point of the hem is pulled in and up, so it reads as boughs and not as a cone. */
export function skirt(r, h, n, y, color) {
  const g = new THREE.ConeGeometry(r, h, n * 2, 1).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), z = p.getZ(i), far = Math.hypot(x, z); if (p.getY(i) < 0 && far > 0.01 && Math.round(Math.atan2(x, z) / (Math.PI / n)) % 2) p.setXYZ(i, x * 0.78, p.getY(i) + h * 0.13, z * 0.78); }
  g.computeVertexNormals(); return paint(g.translate(0, y, 0), color);
}
/** The same tree for far away: a fifth of the triangles. */
export const farPine = () => merge([[1.15, 2.1, 1.3, "#195c44"], [0.8, 1.9, 2.5, "#23795a"]].flatMap(([r, h, y, c]) => [paint(new THREE.ConeGeometry(r, h, 6, 1, true).translate(0, y, 0), c), paint(new THREE.ConeGeometry(r * 0.6, h * 0.52, 6, 1, true).translate(0, y + h * 0.27, 0), "#f1f7ff")]));
export function pine() {
  const parts = [tube(0.12, 0.17, 0.7, 0, 0.35, 0, "#5b3a2a", 8)];
  [[1.2, 1.5, 1.1], [0.96, 1.35, 1.95], [0.7, 1.15, 2.75], [0.44, 0.95, 3.45]].forEach(([r, h, y], i) => parts.push(skirt(r, h, 7, y, i % 2 ? "#23795a" : "#195c44"), skirt(r * 0.7, h * 0.56, 7, y + h * 0.27, "#f1f7ff")));
  return merge(parts);
}
export function snowman() {
  const p = [ball(0.52, 0, 0.46, 0, "#ffffff", 0.94), ball(0.38, 0, 1.14, 0, "#ffffff", 0.96), ball(0.28, 0, 1.68, 0, "#ffffff")];
  for (const s of [-1, 1]) { p.push(ball(0.035, s * 0.1, 1.75, 0.25, "#1c2030"), paint(new THREE.CylinderGeometry(0.02, 0.03, 0.75, 6).rotateZ(s * -1.05).translate(s * 0.62, 1.34, 0), "#6b4630")); }
  for (const y of [1, 1.18, 1.35]) p.push(ball(0.04, 0, y, 0.365, "#c42b3a"));
  p.push(paint(new THREE.ConeGeometry(0.045, 0.3, 8).rotateX(Math.PI / 2).translate(0, 1.67, 0.38), "#f08a2c"), paint(new THREE.TorusGeometry(0.27, 0.075, 8, 22).rotateX(Math.PI / 2).translate(0, 1.44, 0), "#c42b3a"), box(0.13, 0.42, 0.07, 0.16, 1.22, 0.33, "#a81f30"));
  return merge(p);
}
export const topHat = () => merge([tube(0.2, 0.22, 0.32, 0, 0.18, 0, "#1f2436", 18), tube(0.34, 0.34, 0.04, 0, 0.02, 0, "#1f2436", 20), tube(0.224, 0.228, 0.08, 0, 0.09, 0, "#c42b3a", 18)]);
export function gift(w, h, wrap, bow) {
  return merge([box(w, h, w, 0, h / 2, 0, wrap), box(w * 0.2, h + 0.01, w + 0.02, 0, h / 2, 0, bow), box(w + 0.02, h + 0.01, w * 0.2, 0, h / 2, 0, bow), ...[-1, 1].map((s) => paint(new THREE.TorusGeometry(w * 0.17, w * 0.05, 8, 14).scale(1, 0.7, 1).rotateZ(s * 0.5).translate(s * w * 0.15, h + w * 0.09, 0), bow))]);
}
export function star(r = 0.3, deep = 0.12) {
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * 0.48 : r; shape[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
  return new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: true, bevelSize: r * 0.08, bevelThickness: r * 0.12, bevelSegments: 2 }).translate(0, 0, -deep / 2);
}
export function canvas(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.redraw = (next) => { next(g, w, h); map.needsUpdate = true; }; return map;
}
/** A glow is judged a little nearer than it is, so walls and snow close behind never cut it with a straight line. */
export const bloom = (material) => { material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <logdepthbuf_vertex>", "vec4 fore = projectionMatrix * vec4(mvPosition.xy, min(mvPosition.z + 1.6, -0.2), 1.0); gl_Position.z = fore.z / fore.w * gl_Position.w;\n#include <logdepthbuf_vertex>"); }; return material; };
export const glow = () => canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgb(255 255 255/1)"); r.addColorStop(0.22, "rgb(255 255 255/.45)"); r.addColorStop(1, "rgb(255 255 255/0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif';
/** A painted sign board. */
export const sign = (text, back, ink, w = 1024, h = 256) => canvas(w, h, (g) => {
  g.fillStyle = back; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, h * 0.24); g.fill(); g.lineWidth = 9; g.strokeStyle = ink; g.beginPath(); g.roundRect(24, 24, w - 48, h - 48, h * 0.18); g.stroke();
  let size = h * 0.5; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = ink; do { g.font = `800 ${size}px ${DISPLAY}`; size -= 4; } while (g.measureText(text).width > w - 130 && size > 20); g.fillText(text, w / 2, h / 2 + size * 0.05);
});
