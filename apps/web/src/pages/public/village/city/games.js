// The games played in the city itself: kicksled race, the thirteen lads, kubb, tug of war, piñata, the almond.
// A game: { free: walks with the normal controls, wait: seconds of counting down, left, lives, move(dt, t), key(code), hud(), eye, aim, free() }.
import * as THREE from "three";
import { ball, box, merge, paint, star, tube } from "../models";
import { collide, out } from "../world";
import { at, CITY, gameOf, land } from "./plan";
import { buildToy } from "./toys";
import { dash } from "./dash";
import { ski } from "./ski";

const PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), BULBS = ["#ffd27a", "#ff5a4f", "#5fe08f", "#6db8ff", "#ff9ad5"];
const V = (x, y, z) => new THREE.Vector3(x, y, z), local = (p, lx, y, lz) => { const [x, z] = out(p, lx, lz); return V(x, y, z); };

/** Norway: a chair on two long runners, one foot kicks. Twelve rings of light round the city. */
function sled({ add, stuff, s, hero, sparks, sound, done }) {
  const stops = [[165, 21.5], [140, 21.5], [108, 21], [72, 22], [35, 19], [6, 13], [-35, 21.5], [-70, 21.5], [-105, 21], [-140, 21.5]].map(([d, r]) => { const p = at(d, r); return [p.x, p.z]; }).concat([[0, 80], [0, 60]]);
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.16, 12, 40), new THREE.MeshBasicMaterial({ color: "#ffe08a", toneMapped: false }))), ghost = add(new THREE.Mesh(ring.geometry, new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, opacity: 0.45 })));
  const seat = new THREE.Mesh(merge([...[-1, 1].flatMap((k) => [box(0.05, 0.05, 2, k * 0.28, 0.06, 0.45, "#5b6b8f"), paint(new THREE.TorusGeometry(0.2, 0.025, 6, 12, 1.6).rotateY(PI / 2).translate(k * 0.28, 0.26, 1.42), "#5b6b8f"), box(0.05, 1.05, 0.05, k * 0.28, 0.6, 0.32, "#c98d63"), box(0.05, 0.5, 0.05, k * 0.28, 0.3, 0.8, "#c98d63")]), box(0.62, 0.07, 0.55, 0, 0.55, 0.58, "#e5484d"), box(0.62, 0.3, 0.05, 0, 0.92, 0.34, "#e5484d"), box(0.72, 0.05, 0.05, 0, 1.12, 0.32, "#ffcf5a")]), stuff); hero.group.add(seat);
  let n = 0; return { goal: () => stops[n], free: true, wait: 3, left: 30, pace: 9.2, grip: 3.2, hud: () => ({ score: `${n}/12` }), start: () => [...stops[0].map((v, i) => v + [-1.5, -7][i]), 0],
    move(dt, t) {
      const [x, z] = stops[n], [ax, az] = stops[n + 1] || stops[n]; ring.position.set(x, 1.6, z); ghost.position.set(ax, 1.6, az); ghost.visible = n < 11; ring.rotation.y = Math.atan2(s.x - x, s.z - z); ghost.rotation.y = Math.atan2(x - ax, z - az); ring.scale.setScalar(1 + Math.sin(t * 6) * 0.05);
      if (Math.hypot(s.vx, s.vz) > 5) sparks.emit(s.x - Math.sin(s.face) * 0.6, 0.08, s.z - Math.cos(s.face) * 0.6, 2, 1, "#eef4ff", { fall: 4, life: 0.5, size: 0.1, solid: 0.8, up: 0.6 });
      if (Math.hypot(s.x - x, s.z - z) < 2.1) { n += 1; sound.note(n % 7, 0.8); sparks.emit(x, 1.5, z, 50, 4, BULBS[n % 5], { life: 1, size: 0.16 }); if (n === 12) done(12); } if (this.left <= 0) done(n);
    }, end() { hero.group.remove(seat); } };
}

/** Iceland: thirteen brothers sneak into town, one for every night before Christmas. */
function lads({ add, stuff, s, sparks, sound, done, solids, say }) {
  const list = Array.from({ length: 13 }, (_, i) => { const p = at(i * 27.7 + 10, 10 + ((i * 7) % 24)), [x, z] = collide(solids, p.x, p.z, 0.7, land), toy = buildToy(i % 2 ? "nisse" : "tomte", stuff, 0.62 + (i % 4) * 0.07); add(toy.group); toy.group.position.set(x, 0, z); return { toy, x, z, face: i, legs: 1.7, v: 0, i, wait: Math.random() * 3 }; }); let n = 0;
  const grab = (q) => { q.caught = 0.001; n += 1; sound.note(n % 7, 0.9); sound.say(600 + q.i * 25, 4); sparks.emit(q.x, 1, q.z, 40, 3, BULBS[q.i % 5], { life: 1, size: 0.15, up: 2 }); say(q.i); if (n === 13) done(13); };
  return { goal: () => { const q = list.filter((o) => !o.caught).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]; return q && [q.x, q.z]; }, free: true, wait: 3, left: 100, pace: 6.4, hud: () => ({ score: `${n}/13` }), start: () => [CITY.x, CITY.z - 11, PI], hit(p) { const q = list.find((o) => !o.caught && Math.hypot(o.x - p.x, o.z - p.z) < 1.1); if (q) grab(q); },
    move(dt, t) {
      for (const q of list) {
        if (q.caught) { q.caught += dt; q.toy.group.position.y = q.caught * 5; q.toy.group.rotation.y = q.caught * 14; q.toy.group.visible = q.caught < 1.3; continue; } const dx = q.x - s.x, dz = q.z - s.z, far = Math.hypot(dx, dz); q.v = 0;
        if (far < 5.5 && q.legs > 0) { q.legs -= dt; q.v = 5.6; const a = Math.atan2(dx, dz) + Math.sin(t * 2 + q.i) * 0.7; q.face = a; [q.x, q.z] = collide(solids, q.x + Math.sin(a) * q.v * dt, q.z + Math.cos(a) * q.v * dt, 0.4, (x, z) => { const r = Math.hypot(x, z - CITY.z), k = r > 35 ? 35 / r : 1; return [x * k, CITY.z + (z - CITY.z) * k]; }); } else { if (far > 9) q.legs = Math.min(1.7, q.legs + dt * 0.3); q.wait -= dt; if (q.wait < 0) { q.wait = 2 + Math.random() * 3; q.toy.jump(); } q.face = Math.atan2(-dx, -dz); }
        q.toy.step(dt, t, q.v, q.face); q.toy.group.position.x = q.x; q.toy.group.position.z = q.z; if (Math.random() < dt * 1.2) sparks.emit(q.x, 1.9, q.z, 1, 0.3, "#ffe08a", { fall: -0.5, life: 1.2, size: 0.2 }); if (far < 1.15) grab(q);
      } if (this.left <= 0) done(n);
    } };
}

/** Sweden: knock over five blocks with wooden batons; the king falls last or the game is lost. */
function kubb({ add, stuff, s, pose, sparks, sound, done, hint }) {
  const p = gameOf("kubb"), wood = "#d9a066", items = [-2.3, -1.6, -0.9, 0.9, 1.7].map((x) => ({ x, z: 9.4, h: 0.75 })).concat({ x: 0, z: 6.6, h: 1.25, king: true }).map((q) => { const m = add(new THREE.Mesh(q.king ? merge([box(0.34, 1.1, 0.34, 0, 0.55, 0, "#e5484d"), box(0.4, 0.14, 0.4, 0, 1.1, 0, "#ffcf5a"), ...[-1, 0, 1].map((k) => box(0.09, 0.2, 0.36, k * 0.14, 1.25, 0, "#ffcf5a"))]) : merge([box(0.3, 0.7, 0.3, 0, 0.35, 0, wood), box(0.31, 0.12, 0.31, 0, 0.6, 0, "#4a7fd6")]), stuff)); m.position.copy(local(p, q.x, 0.05, q.z)); m.rotation.y = p.turn; m.castShadow = true; return { ...q, m, tilt: 0, down: false }; });
  const stick = add(new THREE.Mesh(merge([tube(0.055, 0.055, 0.55, 0, 0, 0, "#c98d63", 9), tube(0.058, 0.058, 0.1, 0, 0.2, 0, "#e5484d", 9)]), stuff)), arrow = add(new THREE.Mesh(paint(new THREE.ConeGeometry(0.22, 0.9, 3).rotateX(PI / 2).scale(1, 0.12, 1).translate(0, 0, 0.45), "#ffd23f"), new THREE.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false })));
  let left = 8, mode = "aim", aim = 0, power = 0, clock = 0, fly = null, over = 0; const count = () => items.filter((q) => q.down).length;
  return { peek: () => ({ mode, aim, power, items }), wait: 3, eye: local(p, 1.5, 2.9, -2.2), aim: local(p, 0, 0.7, 7), hud: () => ({ score: `${count()}/6`, lives: left, of: 8, bar: mode === "power" ? power : null }), start: () => [...out(p, 0, 1), p.turn],
    key(code) { if (mode === "aim" && code === "Space") { mode = "power"; clock = 0; hint(1); } else if (mode === "power" && code === "Space") { mode = "fly"; left -= 1; hint(0); const d = 4.6 + power * 6.6, time = 0.5 + d * 0.045; fly = { x: 0, y: 1.3, z: 1.3, vx: (Math.sin(aim) * d) / time, vz: (Math.cos(aim) * d) / time, vy: (4.9 * time * time - 1.2) / time, t: 0 }; sound.toss(); return "toss"; } return null; },
    move(dt) {
      clock += dt; const speed = 1 + (8 - left) * 0.09; if (mode === "aim") aim = Math.sin(clock * 1.7 * speed) * 0.36; if (mode === "power") power = 0.5 - Math.cos(clock * 3.1 * speed) / 2;
      arrow.visible = mode !== "fly"; arrow.position.copy(local(p, Math.sin(aim) * 1.6, 0.16, 1 + Math.cos(aim) * 1.6)); arrow.rotation.y = p.turn + aim; arrow.scale.z = mode === "power" ? 0.8 + power * 2 : 1.3; stick.visible = Boolean(fly);
      if (fly) { fly.t += dt; fly.vy -= 9.8 * dt; fly.x += fly.vx * dt; fly.y += fly.vy * dt; fly.z += fly.vz * dt; if (fly.y < 0.12) { fly.y = 0.12; if (fly.vy < -1) { sound.thud(); sparks.emit(...local(p, fly.x, 0.1, fly.z).toArray(), 14, 1.6, "#eef4ff", { fall: 5, life: 0.5, size: 0.1, solid: 0.8 }); } fly.vy *= -0.25; fly.vx *= 0.55; fly.vz *= 0.62; }
        stick.position.copy(local(p, fly.x, fly.y, fly.z)); stick.rotation.set(fly.t * 11, p.turn, 0);
        for (const q of items) if (!q.down && Math.abs(q.x - fly.x) < 0.43 && Math.abs(q.z - fly.z) < 0.36 && fly.y < q.h + 0.12) { q.down = true; q.fall = 0; fly.vz *= 0.55; sound.pop(); sound.note(count(), 0.7); if (q.king && count() < 6) { over = 0.001; } }
        if (fly.t > 1.9 || Math.abs(fly.vz) < 0.25) { fly = null; mode = "aim"; clock = 0; if (!left || count() === 6) over ||= 0.001; } }
      items.forEach((q) => { if (q.down && q.tilt < PI / 2) { q.fall += dt * 6; q.tilt = Math.min(PI / 2, q.tilt + q.fall * dt); q.m.rotation.set(0, p.turn, 0); q.m.rotateX(q.tilt); } }); s.face = p.turn + aim; pose(...out(p, 0, 1), 0, s.face, 0);
      if (over) { over += dt; if (over > 1.3) { const king = items[5].down, n = items.slice(0, 5).filter((q) => q.down).length; done(king && n < 5 ? 0 : n + (king ? 1 : 0), king && n < 5 ? "king" : ""); } }
    } };
}

/** Vietnam: tug of war. Left, right, left, right, faster than they pull. */
function tug({ add, stuff, s, pose, sparks, sound, done, hint }) {
  const p = gameOf("tug"), rope = add(new THREE.Mesh(merge([paint(new THREE.CylinderGeometry(0.05, 0.05, 11, 9).rotateZ(PI / 2), "#e8cf9a"), box(0.3, 0.44, 0.06, 0, -0.14, 0, "#da251d"), paint(star(0.1, 0.03), "#ffdd00").translate(0, -0.14, 0.05)]), stuff)), line = add(new THREE.Mesh(merge([box(0.09, 0.03, 2.6, 0, 0.1, 0, "#da251d"), box(0.09, 0.03, 2.6, -2.2, 0.1, 0, "#ffffff"), box(0.09, 0.03, 2.6, 2.2, 0.1, 0, "#ffffff")]), stuff)); line.position.copy(local(p, 0, 0, 3)); line.rotation.y = rope.rotation.y = p.turn;
  const mates = ["mouseBoy", "mouseGirl"].map((k) => buildToy(k, stuff)), foes = ["nisse", "goose", "penguin"].map((k) => buildToy(k, stuff, 1.05)); [...mates, ...foes].forEach((q) => add(q.group)); let pos = 0, round = 0, side = "", rest = 0, puff = 0;
  return { wait: 3, left: 20, eye: local(p, 0.4, 2.7, 10.2), aim: local(p, 0, 1, 3), hud: () => ({ score: `${round}/3`, bar: (pos + 1) / 2, two: true }), start: () => [...out(p, -2.2, 3), p.turn + PI / 2],
    key(code) { const k = { KeyA: "a", ArrowLeft: "a", KeyD: "d", ArrowRight: "d" }[code]; if (k && k !== side && !rest) { side = k; pos += 0.052; puff = 1; sound.step("snow", 0.8); hint(k === "a" ? 1 : 0); } return null; },
    move(dt, t) {
      puff = Math.max(0, puff - dt * 5); if (rest) { rest -= dt; this.left = 20; pos *= 1 - dt * 2; if (rest <= 0) { rest = 0; pos = 0; } } else { pos -= dt * (0.16 + round * 0.085) * (1 + Math.sin(t * 1.9) * 0.3); if (pos >= 1 || (this.left <= 0 && pos > 0)) { round += 1; sound.win(); sparks.emit(s.x, 2, s.z, 80, 4, "#ffdd00", { life: 1.4, size: 0.18, up: 2 }); if (round === 3) { done(3); return; } rest = 2; } else if (pos <= -1 || this.left <= 0) { done(round); return; } }
      const shift = -clamp(pos, -1, 1) * 2.1, tight = 0.95 + Math.sin(t * 13) * 0.012; rope.position.copy(local(p, shift, tight, 3)); const face = p.turn + PI / 2, [hx, hz] = out(p, -2.1 + shift, 3); s.face = face; pose(hx, 0, hz, face, 0.4, { lean: -0.32 - puff * 0.1 });
      mates.forEach((q, i) => { q.step(dt, t + i, 1.2, face); q.group.position.copy(local(p, -3.3 - i * 1.15 + shift, 0, 3)); q.group.rotation.set(0, q.s.turn, 0); q.group.rotateX(-0.24); }); foes.forEach((q, i) => { q.step(dt, t + i * 2, 1.2, face + PI); q.group.position.copy(local(p, 2.1 + i * 1.2 + shift, 0, 3)); q.group.rotation.set(0, q.s.turn, 0); q.group.rotateX(-0.24 - Math.max(0, -pos) * 0.15); });
      if (Math.random() < dt * 14) sparks.emit(hx, 0.1, hz, 2, 1, "#eef4ff", { fall: 4, life: 0.5, size: 0.1, solid: 0.8, up: 0.7 });
    } };
}

/** Mexico: a star with seven points swings over the square; hit it just as it comes by. */
function pinata({ add, stuff, s, hero, pose, sparks, sound, done, toast }) {
  const p = gameOf("pinata"), pink = ["#ff4f9a", "#ffd23f", "#33c3b5", "#8f6bd1", "#ff8a3c", "#5fb4ff", "#5fe08f"], toy = add(new THREE.Group()), spikes = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * PI * 2, g = [paint(new THREE.ConeGeometry(0.26, 0.85, 14).translate(0, 0.85, 0).rotateZ(-a), pink[i])]; for (let k = 0; k < 3; k += 1) g.push(paint(new THREE.TorusGeometry(0.22 - k * 0.06, 0.035, 6, 14).rotateX(PI / 2).translate(0, 0.62 + k * 0.22, 0).rotateZ(-a), "#fff6e4")); for (let k = -1; k <= 1; k += 1) g.push(box(0.025, 0.42, 0.02, Math.sin(a) * 1.3 + k * 0.05, Math.cos(a) * 1.3 - 0.2, 0, pink[(i + k + 7) % 7])); return merge(g); });
  toy.add(new THREE.Mesh(merge([ball(0.52, 0, 0, 0, "#ff4f9a"), ...Array.from({ length: 5 }, (_, i) => paint(new THREE.TorusGeometry(0.5 * Math.cos((i - 2) * 0.45), 0.05, 6, 24).rotateX(PI / 2).translate(0, Math.sin((i - 2) * 0.45) * 0.5, 0), pink[i])), ...spikes]), stuff)); const rope = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), new THREE.MeshLambertMaterial({ color: "#f3e2c0" }))), pole = add(new THREE.Mesh(merge([box(0.18, 6, 0.18, -3.6, 3, 0, "#33c3b5"), box(0.18, 6, 0.18, 3.6, 3, 0, "#33c3b5"), box(7.5, 0.2, 0.2, 0, 6, 0, "#ff8a3c")]), stuff)), bat = new THREE.Mesh(paint(new THREE.CylinderGeometry(0.075, 0.05, 1.3, 10).translate(0, -0.95, 0), "#e8b06a"), stuff);
  pole.position.copy(local(p, 0, 0, 3.6)); pole.rotation.y = p.turn; hero.arms[0].add(bat); let n = 0, w = 0, swing = 0, shake = 0, row = 0;
  return { peek: () => Math.sin(w) * 2.7, wait: 3, left: 35, eye: local(p, 2.6, 2.5, 9.6), aim: local(p, 0, 2.1, 3), hud: () => ({ score: `${n}/20`, row }), start: () => [...out(p, 0, 2.7), p.turn], end() { hero.arms[0].remove(bat); },
    key(code) { if (code !== "Space" || swing > 0.25) return null; swing = 1; const x = Math.sin(w) * 2.7; if (Math.abs(x) < 0.62) { n += 1; row += 1; shake = 1; sound.pop(); sound.note(n % 7, 0.6); const at3 = toy.position; for (let i = 0; i < 4; i += 1) sparks.emit(at3.x, at3.y, at3.z, 12, 4, pink[(n + i) % 7], { life: 1.2, size: 0.16, up: 1.5 }); if (row % 5 === 0) this.left += 2; if (n === 20) { sparks.emit(at3.x, at3.y, at3.z, 200, 7, "#ffd23f", { life: 2, size: 0.22, up: 3 }); toy.visible = false; done(20); } } else { row = 0; this.left -= 2; sound.toss(); toast(-2); } return "toss"; },
    move(dt, t) { w += dt * (1.9 + n * 0.12); swing = Math.max(0, swing - dt * 3.4); shake *= Math.exp(-dt * 6); const a = (Math.sin(w) * 2.7) / 3.5, l = 3.5 - Math.abs(Math.sin(t * 0.8)) * 0.35; toy.position.copy(local(p, Math.sin(a) * l, 6 - Math.cos(a) * l, 3.6)); toy.rotation.set(0, p.turn + Math.sin(t * 9) * shake * 0.6, -a * 0.7 + Math.sin(t * 30) * shake * 0.2); rope.position.copy(local(p, (Math.sin(a) * l) / 2, 6 - (Math.cos(a) * l) / 2, 3.6)); rope.rotation.set(0, p.turn, a); rope.scale.y = l; pose(...out(p, 0, 2.7), 0, p.turn, 0); hero.arms[0].rotation.set(-2.9 + (swing > 0 ? Math.sin(swing * PI) * 1.9 : 0), 0, -0.2); s.face = p.turn; if (this.left <= 0) done(n); } };
}

/** Denmark: one whole almond in the rice pudding. Watch the bowls. */
function almond({ add, stuff, s, pose, sparks, sound, done, hint }) {
  const p = gameOf("almond"), X = [-1.5, -0.5, 0.5, 1.5], table = add(new THREE.Mesh(merge([box(4.4, 0.12, 1.3, 0, 1, 0, "#fff6e4"), box(4.5, 0.4, 1.4, 0, 0.78, 0, "#c8102e"), ...[-2, 2].flatMap((x) => [-0.5, 0.5].map((z) => box(0.12, 0.7, 0.12, x, 0.35, z, "#6e4530")))]), stuff)), bowls = X.map((x, i) => add(new THREE.Mesh(merge([paint(new THREE.LatheGeometry([[0, 0], [0.2, 0.01], [0.38, 0.2], [0.42, 0.34], [0.38, 0.34], [0, 0.3]].map(([a, b]) => new THREE.Vector2(a, b)), 26), ["#4a7fd6", "#e5484d", "#3b9b8f", "#f2a93b"][i]), paint(new THREE.SphereGeometry(0.37, 20, 8, 0, 7, 0, PI / 2).scale(1, 0.35, 1).translate(0, 0.3, 0), "#fffaf0"), ball(0.1, 0, 0.43, 0, "#c02a4a", 0.6)]), stuff)));
  const nut = add(new THREE.Mesh(ball(0.12, 0, 0, 0, "#d99a5a", 1.6), stuff)), hand = add(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false }))); table.position.copy(local(p, 0, 0, 2.6)); table.rotation.y = p.turn; bowls.forEach((b) => { b.rotation.y = p.turn; });
  let round = 0, where = 1, slots = [0, 1, 2, 3], swaps = 0, swap = null, mode = "show", clock = 0, pick = 1, lost = false; const open = () => { mode = "show"; clock = 0; hint(0); };
  return { peek: () => ({ mode, pick, at: slots.indexOf(where) }), wait: 2, eye: local(p, 0, 3, 6.6), aim: local(p, 0, 1.1, 2.4), hud: () => ({ score: `${round}/7` }), start: () => [...out(p, 0, 1.2), p.turn],
    key(code) { if (mode !== "pick") return null; if (code === "KeyA" || code === "ArrowLeft") pick = Math.max(0, pick - 1); if (code === "KeyD" || code === "ArrowRight") pick = Math.min(3, pick + 1); const n = /^Digit([1-4])$/.exec(code); if (n) pick = n[1] - 1; if (code === "Space" || n) { mode = "open"; clock = 0; lost = slots[pick] !== where; sound[lost ? "thud" : "win"](); } else sound.pop(); return null; },
    move(dt, t) {
      clock += dt; const speed = 0.62 - round * 0.065; if (mode === "show" && clock > 1.5) { mode = "mix"; swaps = 4 + round * 2; clock = 0; } if (mode === "mix" && !swap) { if (!swaps) { mode = "pick"; pick = 1; hint(1); } else { swaps -= 1; const a = Math.floor(Math.random() * 4), b = (a + 1 + Math.floor(Math.random() * 3)) % 4; swap = { a, b, k: 0 }; sound.step("wood", 0.7); } }
      const spot = slots.map((_, i) => X[i]), deep = [0, 0, 0, 0]; if (swap) { swap.k += dt / speed; const k = Math.min(1, swap.k), e = k * k * (3 - 2 * k), { a, b } = swap; spot[a] = X[a] + (X[b] - X[a]) * e; spot[b] = X[b] + (X[a] - X[b]) * e; deep[a] = Math.sin(k * PI) * 0.5; deep[b] = -deep[a]; if (k === 1) { [slots[a], slots[b]] = [slots[b], slots[a]]; spot[a] = X[a]; spot[b] = X[b]; swap = null; } }
      const lift = (i) => { const up = mode === "show" ? Math.sin(Math.min(1, clock / 1.5) * PI) : mode === "open" ? Math.min(1, clock * 3) : 0; return slots[i] === where || (mode === "open" && i === pick) ? up * 0.75 : 0; }; slots.forEach((id, i) => { bowls[id].position.copy(local(p, spot[i], 1.06 + lift(i), 2.6 + deep[i])); }); const home = slots.indexOf(where); nut.position.copy(local(p, spot[home], 1.2, 2.6 + deep[home])); nut.visible = mode === "show" || mode === "open"; hand.visible = mode === "pick"; hand.position.copy(local(p, X[pick], 2 + Math.sin(t * 7) * 0.07, 2.6));
      if (mode === "open" && clock > 1.3) { if (lost) { done(round); return; } round += 1; sparks.emit(...local(p, X[pick], 1.6, 2.6).toArray(), 40, 3, "#ffd23f", { life: 1, size: 0.14, up: 1 }); if (round === 7) done(7); else open(); } pose(...out(p, 0, 1.2), 0, p.turn, 0); s.face = p.turn;
    } };
}
export const PLAY = { sled, lads, kubb, tug, pinata, almond, ski, dash };
