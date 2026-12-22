// The visitor's own character: a small person in winter clothes, built from round shapes and moved by hand.
import * as THREE from "three";
import { COATS } from "./coats";
import { ball, box, merge, paint, tube } from "./models";

export function buildHero(shadows) {
  const group = new THREE.Group(), body = new THREE.Group(), coat = new THREE.MeshStandardMaterial({ roughness: 0.85 }), trim = new THREE.MeshStandardMaterial({ roughness: 1 }), wool = new THREE.MeshStandardMaterial({ roughness: 0.95 }), skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadows; parent.add(m); return m; };
  group.add(body);
  add(body, new THREE.LatheGeometry([[0, 0.38], [0.35, 0.4], [0.34, 0.5], [0.29, 0.72], [0.23, 0.92], [0.12, 1], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 26), coat);
  add(body, new THREE.TorusGeometry(0.335, 0.06, 10, 28).rotateX(Math.PI / 2), trim, 0, 0.42);
  for (const y of [0.58, 0.72, 0.85]) add(body, new THREE.SphereGeometry(0.026, 8, 8), trim, 0, y, y < 0.6 ? 0.335 : y < 0.8 ? 0.295 : 0.255);
  // Head: the face looks along +z, which is the way the character walks.
  const head = new THREE.Group(); head.position.y = 1.2; body.add(head);
  const hair = "#2b1d18"; add(head, merge([ball(0.27, 0, 0, 0, "#f3c6a0", 0.96), ball(0.045, 0, -0.03, 0.27, "#eab389"), ...[-1, 1].flatMap((s) => [ball(0.034, s * 0.1, 0.02, 0.247, "#1c1820", 1.25), ball(0.011, s * 0.1 + 0.012, 0.037, 0.276, "#ffffff"), ball(0.055, s * 0.165, -0.065, 0.2, "#ee9180", 0.7), ball(0.055, s * 0.265, -0.02, 0, "#f3c6a0")]), paint(new THREE.TorusGeometry(0.055, 0.012, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, -0.085, 0.247), "#9c4a3c"), ball(0.272, 0, 0.02, -0.035, hair, 0.97)]), skin);
  add(head, new THREE.SphereGeometry(0.295, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), wool, 0, 0.045, -0.015); add(head, new THREE.TorusGeometry(0.28, 0.062, 10, 28).rotateX(Math.PI / 2), trim, 0, 0.085, -0.01);
  const pom = add(head, new THREE.IcosahedronGeometry(0.1, 2), trim, 0, 0.4, -0.02);
  // Scarf: a ring and a tail that lags behind.
  const knit = new THREE.MeshStandardMaterial({ roughness: 1 }); add(body, new THREE.TorusGeometry(0.17, 0.075, 10, 24).rotateX(Math.PI / 2), knit, 0, 0.99);
  const tail = []; let hang = new THREE.Group(); hang.position.set(0.1, 0.98, -0.16); body.add(hang); for (let i = 0; i < 4; i += 1) { add(hang, new THREE.BoxGeometry(0.15, 0.15, 0.05).translate(0, -0.075, 0), knit); tail.push(hang); const next = new THREE.Group(); next.position.y = -0.145; hang.add(next); hang = next; }
  const limb = (x, y, parts) => { const g = new THREE.Group(); g.position.set(x, y, 0); parts(g); body.add(g); return g; };
  const arms = [-1, 1].map((s) => limb(s * 0.235, 0.89, (g) => { add(g, new THREE.CapsuleGeometry(0.082, 0.26, 6, 14).translate(0, -0.17, 0), coat); add(g, new THREE.TorusGeometry(0.08, 0.032, 8, 16).rotateX(Math.PI / 2), trim, 0, -0.32); add(g, new THREE.SphereGeometry(0.09, 14, 12), knit, 0, -0.41); }));
  const boot = merge([tube(0.085, 0.085, 0.3, 0, -0.13, 0, "#33415f"), tube(0.1, 0.105, 0.17, 0, -0.28, 0, "#5b3626"), paint(new THREE.SphereGeometry(0.11, 14, 10).scale(1, 0.62, 1.45).translate(0, -0.35, 0.055), "#5b3626"), box(0.2, 0.03, 0.31, 0, -0.41, 0.055, "#2f1d15")]);
  const legs = [-1, 1].map((s) => limb(s * 0.12, 0.425, (g) => add(g, boot, skin)));
  // The snowball waits in the right hand while it is being thrown.
  const held = add(arms[0], new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 }), 0, -0.52); held.visible = false;
  const s = { walk: 0, pace: 0, up: 0, vy: 0, throwing: 0, cheer: 0, turn: Math.PI, bend: 0, blink: 0 }, turn = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
  const wear = (name) => { const [a, b, c] = COATS[name] || COATS.red; coat.color.set(a); trim.color.set(b); knit.color.set(c); wool.color.set(c); }; wear("red");
  return {
    group, wear, get height() { return s.up; }, get grounded() { return s.up === 0; },
    jump() { if (s.up > 0) return false; s.vy = 4.6; s.up = 0.001; return true; },
    toss() { s.throwing = 1; held.visible = true; }, cheer() { s.cheer = 1.6; },
    /** v: metres a second along the street, side: sideways. Returns true on the beat of a footstep. */
    step(dt, t, v, side, look) {
      const fast = Math.min(1, Math.abs(v) / 4.2), before = Math.floor(s.walk / Math.PI); s.pace += (fast - s.pace) * Math.min(1, dt * 9); s.walk += dt * Math.min(15, 3 + Math.abs(v) * 2.6) * (Math.abs(v) > 0.12 ? 1 : 0);
      const go = Math.abs(v) > 0.12 || Math.abs(side) > 0.2 ? Math.atan2(side, -v) : look; s.turn = turn(s.turn, go, Math.min(1, dt * 8)); group.rotation.y = s.turn;
      if (s.up > 0) { s.vy -= 12 * dt; s.up += s.vy * dt; if (s.up <= 0) { s.up = 0; s.vy = 0; s.bend = 1; } } s.bend *= Math.exp(-dt * 9); s.throwing = Math.max(0, s.throwing - dt * 2.6); if (s.throwing < 0.5) held.visible = false; s.cheer = Math.max(0, s.cheer - dt);
      const w = Math.sin(s.walk), air = s.up > 0 ? 1 : 0, p = s.pace; body.position.y = Math.abs(Math.cos(s.walk)) * 0.055 * p - s.bend * 0.08 + Math.sin(t * 2) * 0.006; body.scale.y = 1 - s.bend * 0.12 + Math.sin(t * 2) * 0.006; body.rotation.set(p * 0.13, 0, Math.sin(s.walk) * 0.035 * p);
      legs.forEach((leg, i) => { const k = i ? -1 : 1; leg.rotation.x = air ? (i ? 0.7 : -0.4) : w * k * 0.85 * p; leg.position.y = 0.425 + Math.max(0, Math.cos(s.walk) * k) * 0.07 * p; });
      const happy = s.cheer > 0 ? Math.min(1, s.cheer * 3) : 0; arms.forEach((arm, i) => { const k = i ? 1 : -1, out = i ? 1 : -1; arm.rotation.x = air ? -1.1 : w * k * 0.8 * p; arm.rotation.z = out * (0.24 + air * 0.8 + happy * (2.2 + Math.sin(t * 14) * 0.25)); if (happy) arm.rotation.x *= 1 - happy; });
      if (s.throwing > 0) arms[0].rotation.set(s.throwing > 0.5 ? -2.7 + (1 - s.throwing) * 1.2 : -2.1 + (0.5 - s.throwing) * 4, 0, -0.25);
      head.rotation.set(-p * 0.1 + Math.sin(t * 0.9) * 0.03, Math.sin(t * 0.5) * 0.18 * (1 - p), Math.sin(t * 0.7) * 0.03); pom.position.x = -Math.sin(s.walk) * 0.025 * p; pom.position.y = 0.4 + s.bend * 0.05;
      tail.forEach((part, i) => { part.rotation.x = 0.12 + p * (0.36 - i * 0.05) + Math.sin(t * (3 + p * 6) - i * 0.9) * (0.05 + p * 0.13); });
      group.position.y = s.up; return !air && p > 0.15 && Math.floor(s.walk / Math.PI) !== before;
    },
  };
}
