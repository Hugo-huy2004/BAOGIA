// The game: walking, camera, people, snowballs, colour coming back. The page around it only shows words and buttons.
import * as THREE from "three";
import { buildVillage, BULBS } from "./build";
import { CAST, dogHome } from "./cast";
import { buildBulbs, buildColour, buildSky, buildSnow, buildSparks, buildVeil, cloud } from "./fx";
import { bloom, glow } from "./models";
import { buildDog, buildPerson } from "./people";
import { buildSound } from "./sound";
import { collide, door, into, near, out, placeOf, PLACES, ROOM, route } from "./world";

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), PI = Math.PI;
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* not allowed */ } };

/** on: { ready, near, use, found, bell, win, star, spot } — see VillagePage for what each one shows. */
export function createVillage(el, { shops, stalls, works, phone, look, kept, on }) {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: !phone, powerPreference: "high-performance" });
  let ratio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.shadowMap.enabled = !phone; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(phone ? 60 : 50, 1, 0.1, 260); scene.fog = new THREE.Fog("#47508c", 26, 105);
  const colour = buildColour(9), stuff = colour.teach(new THREE.MeshLambertMaterial({ vertexColors: true }), 0.82), shine = colour.teach(new THREE.MeshBasicMaterial({ vertexColors: true }), 0.34), halo = glow();
  const v = buildVillage(scene, { stuff, shine, halo, phone, shops, stalls, works, year: "2027" }), { targets, solids } = v;
  const sky = buildSky(), snow = buildSnow(phone ? 420 : 900), sparks = buildSparks(phone ? 800 : 1700), veil = buildVeil(), lights = buildBulbs(v.bulbs, colour); scene.add(sky.mesh, snow.mesh, sparks.mesh, veil.mesh, lights.mesh);
  const hemi = new THREE.HemisphereLight("#b4c4ff", "#6a6f9e", 1.75), moon = new THREE.DirectionalLight("#cfdcff", 1.5), lamp = new THREE.PointLight("#ffbd72", 14, 15, 1.4), key = new THREE.PointLight("#fff0da", 2.6, 7, 1.6), camp = new THREE.PointLight("#ff8a3c", 30, 13, 1.5); scene.add(hemi, moon, moon.target, lamp, key, camp); camp.position.set(placeOf("fire").x, 1.6, placeOf("fire").z);
  if (!phone) { moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 50 }); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.04; }
  const sprite = (map, color, opacity, add) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, opacity, transparent: true, depthWrite: false, ...(add && { blending: THREE.AdditiveBlending }) })); scene.add(m); return m; };
  const orb = sprite(halo, "#dfe9ff", 0.5, true); orb.scale.setScalar(34); orb.material.fog = orb.material.depthTest = false; orb.renderOrder = -4; const disc = new THREE.Mesh(new THREE.CircleGeometry(5.4, 40), new THREE.MeshBasicMaterial({ color: "#fdf8e4", fog: false })); disc.renderOrder = -3; scene.add(disc);

  // Smoke hides every place until somebody comes near
  const mist = new THREE.CanvasTexture(cloud()), shroud = PLACES.map((p) => { const [x, z] = p.shop ? out(p, 0, ROOM.d + 0.6) : [p.x, p.z], n = phone ? 6 : 10; return { gone: 0, list: Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28, r = p.shop ? 1.5 + (i % 3) * 1.4 : 2 + (i % 3) * 1.8, m = sprite(mist, i % 3 ? "#c9d4ff" : p.tone, 0.62); return { m, a, r, x, z, y: 1 + (i % 4) * 0.8, k: 6 + (i % 3) * 1.6, spin: (i % 2 ? 1 : -1) * (0.05 + (i % 4) * 0.02) }; }) }; });

  // People
  const hero = buildPerson(look, !phone); scene.add(hero.group);
  const blobMap = new THREE.MeshBasicMaterial({ map: halo, color: "#10142e", transparent: true, opacity: 0.5, depthWrite: false }), blob = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25).rotateX(-PI / 2), blobMap); m.position.y = 0.07; scene.add(m); return m; }, under = blob();
  const bang = new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#fff4dc"; g.beginPath(); g.roundRect(10, 6, 76, 62, 26); g.fill(); g.beginPath(); g.moveTo(36, 62); g.lineTo(48, 86); g.lineTo(60, 62); g.fill(); g.fillStyle = "#b72a39"; for (const x of [30, 48, 66]) { g.beginPath(); g.arc(x, 37, 6.5, 0, 7); g.fill(); } return c; })()); bang.colorSpace = THREE.SRGBColorSpace;
  const cast = CAST().map((c) => {
    const man = buildPerson(c.look), n = { ...c, man, v: 0, face: c.turn, hx: c.x, hz: c.z, blob: blob(), met: false, wait: 2 + Math.random() * 4, tx: c.x, tz: c.z, a: Math.atan2(c.x, c.z) }; scene.add(man.group); man.s.turn = c.turn;
    n.mark = sprite(bang, "#ffffff", 1); n.mark.scale.setScalar(0.46); n.mark.material.toneMapped = false; const proxy = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.9).translate(0, 0.9, 0)); proxy.visible = false; man.group.add(proxy); n.t = { o: proxy, kind: "npc", id: c.id, npc: n, reach: c.room ? 3.1 : c.guide ? 3.4 : 2.3, room: c.room }; targets.push(n.t);
    if (c.lantern) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.17), new THREE.MeshBasicMaterial({ color: "#ffd27a" })); l.position.set(0, -0.66, 0); man.arms[0].add(l); n.light = sprite(halo, "#ffc766", 0.8, true); bloom(n.light.material); n.light.scale.setScalar(2.4); }
    return n;
  }), who = (id) => cast.find((n) => n.id === id), guide = who("dom");
  const [dx, dz] = dogHome(), pet = buildDog(), dog = { ...pet, x: dx, z: dz, face: 0, follow: false, v: 0 }; scene.add(dog.group); { const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 1.1).translate(0, 0.45, 0)); proxy.visible = false; dog.group.add(proxy); dog.blob = blob(); targets.push({ o: proxy, kind: "dog", id: "dog", npc: dog, reach: 2 }); }
  targets.push({ o: new THREE.Object3D(), kind: "fire", id: "fire", x: placeOf("fire").x, z: placeOf("fire").z, reach: 2.4 }, { o: v.sleigh.children[0], kind: "sleigh", id: "sleigh", x: 7.2, z: 1.4, reach: 2.8 });

  const prints = Array.from({ length: 52 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.34).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: halo, color: "#59649c", transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; }); let foot = 0;
  const balls = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#8fa0d0", emissiveIntensity: 0.4 })); m.visible = false; scene.add(m); return { m, t: 1 }; }); let ballAt = 0;
  const prize = sprite(halo, "#ffe08a", 1, true); prize.scale.setScalar(1.7); prize.visible = false; const prizeCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: "#fff3b8" })); prizeCore.visible = false; scene.add(prizeCore);

  const sound = buildSound(), s = {
    mode: "intro", t: 0, x: 0, z: 22.4, vx: 0, vz: 0, face: PI, yaw: 0.35, pitch: 0.1, dist: 3.3, zoom: phone ? 5.8 : 5, in: { x: 0, y: 0, run: false }, held: 0, path: [], then: null, stuck: 0, room: null, panel: null, near: null, eye: new THREE.Vector3(0, 2, 19), aim: new THREE.Vector3(0, 1.2, 22), shift: 0, warp: null,
    party: 0, shell: 0, bells: 0, won: false, lead: null, fly: 0, game: null, kidHits: 0, shake: 0, talk: null, warm: 0,
  };
  const zones = [...PLACES.map((p) => ({ x: p.x, z: p.z, tone: p.tone, r: 0, to: 0, glow: 0 })), { x: 0, z: 0, tone: "#ffd9a0", r: 0, to: 0, glow: 0 }, { x: 0, z: 0, tone: "#fff0b8", r: 95, to: 95, glow: 0 }], [aura, whole] = [zones[7], zones[8]], found = new Set();
  const cool = new THREE.Color("#3d4684"), warm = new THREE.Color("#7a4a2c"), rose = new THREE.Color("#6a4a92"), ray = new THREE.Raycaster(), point = new THREE.Vector2(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), bellAt = new THREE.Vector3(); let raf = 0, last = 0, slow = 0, dead = false, W = 1, H = 1;
  const pan = (x, z) => clamp(Math.sin(near(s.yaw, Math.atan2(x - s.x, z - s.z)) - s.yaw) * -0.8, -1, 1);
  const firework = () => { const a = s.yaw + (Math.random() - 0.5) * 1.3, far = 34 + Math.random() * 16, x = s.x + Math.sin(a) * far, y = 15 + Math.random() * 11, z = s.z + Math.cos(a) * far, c = ["#ffd27a", "#ff5a6a", "#7be0a0", "#7ab8ff", "#d88bff"][Math.floor(Math.random() * 5)]; sparks.emit(x, y, z, phone ? 60 : 120, 10, c, { fall: 3, life: 2, size: 0.72, drag: 0.965 }); sparks.emit(x, y, z, 1, 0, "#fff7e0", { fall: 0, life: 0.35, size: 12, dim: 0.7 }); sound.boom(0.8); };
  const warp = (x, z, face, room, after) => { if (!s.warp) { s.warp = { t: 0, x, z, face, room, after }; s.path = []; s.then = null; } };

  /** A place gives its colour back. */
  const discover = (id, quiet) => {
    const i = PLACES.findIndex((p) => p.id === id); if (i < 0 || found.has(id)) return; found.add(id); shroud[i].gone = 0.0001; zones[i].to = 15.5; const full = found.size === PLACES.length;
    if (quiet) { zones[i].r = 15.5; shroud[i].gone = 1; } else { zones[i].glow = 1; sound.wave(i); buzz([20, 40, 30]); hero.cheer(); sparks.emit(s.x, 1.2, s.z, 70, 3.6, PLACES[i].tone, { life: 1.4, size: 0.15, up: 2 }); if (full) { whole.to = 95; whole.glow = 1; s.party = 16; s.fly = 0.001; sound.win(); sound.sleigh(); } }
    on.found(id, found.size);
  };
  const ringBell = (b) => {
    b.swing = 1.4; sound.bell(1 + b.i * 0.25, pan(b.pivot.position.x, 5.5)); buzz(30); b.pivot.getWorldPosition(bellAt); sparks.emit(b.pivot.position.x, 4.3, 5.7, 50, 3, "#ffd27a", { life: 1.2, size: 0.14, up: 1 }); if (b.lit) return; b.lit = true; s.bells += 1; on.bell(s.bells);
    if (s.bells === 3) { s.won = true; whole.to = Math.max(whole.to, 13.5); whole.glow = 1; s.party = 12; hero.cheer(3); buzz([60, 60, 60, 60, 160]); sound.win(); cast.forEach((n) => { if (!n.room && !n.skate) { const a = s.yaw + (Math.random() - 0.5) * 2.7; n.run = { a, r: 2.9 + Math.random() * 1.8 }; } }); setTimeout(() => { if (!dead) on.win(); }, 3800); setTimeout(() => cast.forEach((n) => { n.run = null; n.tx = n.hx; n.tz = n.hz; }), 13000); }
  };
  const hit = (b) => {
    const at = b.to, t = b.target; sparks.emit(at.x, at.y, at.z, 28, 2.5, "#f2f7ff", { fall: 6, life: 0.7, size: 0.11, solid: 0.9 }); sound.thud(); buzz(15);
    if (b.by) { if (Math.hypot(at.x - s.x, at.z - s.z) < 0.75 && hero.height < 0.4) { hero.hurt(); s.shake = 1; buzz(60); sound.pop(); } return; }
    const bell = v.bells.find((q) => { q.o.getWorldPosition(bellAt); return Math.hypot(bellAt.x - at.x, bellAt.y - 0.45 - at.y) < 0.85 && Math.abs(at.z - 5.5) < 1.2; }); if (bell) { ringBell(bell); return; } if (!t) return;
    if (t.kind === "man") { t.vy = 4.4; t.o.scale.y = 0.86; sound.pop(); } if (t.kind === "box") { t.o.scale.setScalar(0.7); sound.bell(1.5); sparks.emit(at.x, at.y + 0.3, at.z, 60, 3.4, BULBS[Math.floor(Math.random() * 5)], { life: 1.4, size: 0.14, up: 3 }); firework(); }
    if (t.kind === "npc") { t.npc.man.hurt(); t.npc.man.cheer(0.9); sound.say(t.npc.voice, 3); if (t.id === "ti") { s.kidHits += 1; if (s.kidHits === 3) on.use({ kind: "npc", id: "ti", won: true }); } } if (t.kind === "dog") { dog.s.joy = 1.5; sound.bark(); }
  };
  const throwTo = (to, target, from, by) => { const b = balls[(ballAt += 1) % 8]; b.from = from; b.to = to; b.target = target; b.by = by; b.t = 0; const far = from.distanceTo(to); b.time = 0.24 + far * 0.043; b.high = 0.3 + far * 0.05; b.m.visible = true; b.m.position.copy(from); sound.toss(); };
  const find = (x, y) => { point.set(x, y); ray.setFromCamera(point, camera); const list = targets.filter((t) => !t.o.isObject3D || (t.room ? t.room === s.room : !s.room)); const h = ray.intersectObjects(list.map((t) => t.o), false).find((q) => q.distance < 46); return h && { at: h.point, target: list.find((t) => t.o === h.object) }; };
  const ground = (x, y) => { point.set(x, y); ray.setFromCamera(point, camera); const { origin: o, direction: d } = ray.ray; return d.y < -0.02 ? o.clone().addScaledVector(d, -o.y / d.y) : null; };
  const spotOf = (t) => (t.npc ? [t.npc.x, t.npc.z] : [t.x, t.z]);

  const meet = (t) => {
    if (!t) return; if (t.kind === "sleigh") { sound.sleigh(); if (!s.fly) s.fly = 0.001; return; }
    if (t.kind === "dog") { dog.s.joy = 2.5; dog.follow = true; sound.bark(); hero.s.bend = 0.8; buzz(20); sparks.emit(dog.x, 1, dog.z, 16, 0.9, "#ff8fb0", { fall: -1, life: 1.3, size: 0.17, up: 0.8 }); on.use({ kind: "dog", id: "dog" }); return; }
    const [x, z] = spotOf(t); s.face = Math.atan2(x - s.x, z - s.z); s.path = []; s.then = null; if (t.npc) { t.npc.met = true; t.npc.man.wave(); sound.say(t.npc.voice, 8); if (t.id === "noel") sound.ho(); } else { sound.puff(); sound.bell(1.3, pan(x, z)); } on.use({ kind: t.kind, id: t.id, npc: undefined });
  };
  const walk = (tx, tz, then, reach = 0.4) => { s.path = s.room ? [[tx, tz]] : route(s.x, s.z, tx, tz); s.then = then; s.reach = reach; s.stuck = 0; };

  const step = (dt) => {
    s.t += dt; const t = s.t, play = s.mode === "play", open = Boolean(s.panel);
    // Where the visitor wants to go: keys and swipes first, then a planned walk
    let gx = 0, gz = 0, pace = 0; const push = Math.hypot(s.in.x, s.in.y);
    if (play && push > 0.08 && !s.warp) { s.path = []; s.then = null; const a = s.yaw - Math.atan2(s.in.x, s.in.y); gx = Math.sin(a); gz = Math.cos(a); pace = Math.min(1, push) * (s.in.run ? 6.4 : 4); }
    else if (play && s.path.length && !s.warp) {
      const [tx, tz] = s.path[0], far = Math.hypot(tx - s.x, tz - s.z), final = s.path.length === 1, wait = s.lead && s.follow && Math.hypot(guide.x - s.x, guide.z - s.z) < 1.5; if (far < (final ? s.reach : 1.3)) { s.path.shift(); if (!s.path.length) { const f = s.then; s.then = null; f?.(); } } else if (!wait) { gx = (tx - s.x) / far; gz = (tz - s.z) / far; pace = s.room ? 3.4 : 5.4; s.stuck += dt * (Math.hypot(s.vx, s.vz) < 0.8 ? 1 : -1); if (s.stuck > 1.1) { s.stuck = 0; s.path.shift(); } else s.stuck = Math.max(0, s.stuck); }
    }
    const pond = placeOf("pond"), ice = !s.room && Math.hypot(s.x - pond.x, s.z - pond.z) < pond.r - 0.1, grip = Math.min(1, dt * (ice ? (pace ? 2.1 : 0.7) : 11)); s.vx += (gx * pace - s.vx) * grip; s.vz += (gz * pace - s.vz) * grip; const speed = Math.hypot(s.vx, s.vz); if (pace > 0.2) s.face = Math.atan2(gx, gz);
    if (!s.warp) {
      s.x += s.vx * dt; s.z += s.vz * dt;
      if (s.room) { const p = placeOf(s.room); let [lx, lz] = into(p, s.x, s.z); lx = clamp(lx, -3.3, 3.3); if (lz < -3.6) lz = -3.6; if (lz > 6.2) { const [ox, oz] = door(s.room); sound.door(); warp(ox, oz, p.turn, null); } [s.x, s.z] = out(p, lx, Math.min(6.2, lz)); }
      else { for (const p of PLACES) if (p.shop) { const [lx, lz] = into(p, s.x, s.z); if (Math.abs(lx) < 1.7 && lz < ROOM.d + 0.95 && lz > 5 && pace && gx * Math.sin(p.turn) + gz * Math.cos(p.turn) < -0.2) { const [ix, iz] = out(p, 0, 4.5); sound.door(); warp(ix, iz, p.turn + PI, p.id); } } if (!s.warp) [s.x, s.z] = collide(solids, s.x, s.z, 0.36); }
    } else { const w = s.warp, was = w.t; w.t += dt * 1.55; if (was < 0.5 && w.t >= 0.5) { s.x = w.x; s.z = w.z; s.face = s.yaw = w.face; s.vx = s.vz = 0; s.room = w.room; s.pitch = w.room ? 0.2 : 0.26; s.cut = true; if (w.room) { discover(w.room); v.posters[w.room].forEach((q) => { q.k = 0; }); } on.spot(w.room); } if (w.t >= 1) { s.warp = null; w.after?.(); } }
    // The visitor's body
    const fall = hero.height, beat = hero.step(dt, t, speed, s.face, { slide: ice ? Math.min(1, speed / 2) : 0 }), ringed = Math.hypot(s.x, s.z), floor = s.room ? "wood" : ice ? "ice" : ringed < 12 && ringed > 6 ? "stone" : "snow"; hero.group.position.x = s.x; hero.group.position.z = s.z; under.position.x = s.x; under.position.z = s.z;
    if (fall > 0 && hero.height === 0) { sparks.emit(s.x, 0.08, s.z, 20, 1.9, "#eef4ff", { fall: 4, life: 0.6, size: 0.1, solid: 0.8 }); sound.step(floor, 1.7); buzz(12); }
    if (beat) { sound.step(floor); if (floor === "snow" || floor === "stone") { const m = prints[foot % 52], q = foot % 2 ? 0.14 : -0.14, c = Math.cos(s.face), n = Math.sin(s.face); m.position.set(s.x + q * c, 0.075, s.z - q * n); m.rotation.y = s.face; m.material.opacity = 0.75; sparks.emit(m.position.x, 0.06, m.position.z, 4, 0.7, "#eef4ff", { fall: 3, life: 0.4, size: 0.07, solid: 0.7, up: 0.5 }); foot += 1; } } prints.forEach((m) => { m.material.opacity *= 1 - dt * 0.12; });
    if (ice && speed > 1.5) { if (Math.random() < dt * 24) sparks.emit(s.x, 0.08, s.z, 2, 0.8, "#dff4ff", { fall: 3, life: 0.4, size: 0.06, solid: 0.8, up: 0.6 }); if (Math.sin(t * 5) > 0.97) sound.step("ice", speed / 4); }
    if (!s.room && s.mode === "play" && Math.sin(t * 1.9) > 0.985 && Math.random() < 0.5) sparks.emit(s.x + Math.sin(s.face) * 0.4, 1.25 + hero.height, s.z + Math.cos(s.face) * 0.4, 2, 0.15, "#dfe8ff", { fall: -0.3, life: 1.1, size: 0.16, solid: 0.35, dim: 0.35 });

    // Places nobody has entered yet
    if (play && !s.warp && !s.room) for (const p of PLACES) if (!p.shop && !found.has(p.id) && Math.hypot(p.x - s.x, p.z - s.z) < p.r + 1.2) discover(p.id);
    aura.x = s.x; aura.z = s.z; zones.forEach((q, i) => { const d = q.to - q.r; q.r += clamp(d, -dt * 46, dt * (i === 8 ? 21 : 10)); if (Math.abs(d) < 0.3) q.glow *= 1 - dt * 1.6; colour.set(i, q.x, q.z, q.r, q.glow + (i === 8 && d < -1 ? 0.8 : 0), q.tone); });
    shroud.forEach((q) => { if (q.gone && q.gone < 1) q.gone = Math.min(1, q.gone + dt * 0.55); const g = q.gone, show = play || s.mode === "wake" ? Math.min(1, (s.wake || 0)) : 0; q.list.forEach((c) => { c.m.visible = g < 1 && show > 0.01; if (!c.m.visible) return; const e = g * g, a = c.a + t * c.spin + e * 3.2, r = c.r * (1 + e * 2.4); c.m.position.set(c.x + Math.sin(a) * r, c.y + e * 3.5 + Math.sin(t * 0.5 + c.a) * 0.2, c.z + Math.cos(a) * r); c.m.scale.setScalar(c.k * (0.8 + show * 0.2) * (1 + e * 0.9)); c.m.material.rotation = c.a + t * c.spin * 2 + e * 2; c.m.material.opacity = 0.62 * show * (1 - g) ** 1.4 * clamp((c.m.position.distanceTo(s.eye) - 4) / 6, 0, 1); }); }); if (play) s.wake = Math.min(1, (s.wake || 0) + dt * 0.6);
    for (const [lampLight, k] of v.lamps) { const p = lampLight.position; lampLight.material.opacity = k * (0.1 + 0.9 * colour.at(p.x, p.z)); }

    // People of the village
    for (const n of cast) {
      const talking = s.panel?.kind === "npc" && s.panel.id === n.id, far = Math.hypot(n.x - s.x, n.z - s.z); let tx = n.x, tz = n.z, want = 0, face = n.face, slide = 0;
      if (n.run) { tx = s.x + Math.sin(n.run.a) * n.run.r; tz = s.z + Math.cos(n.run.a) * n.run.r; want = 5.2; } else if (talking) { face = Math.atan2(s.x - n.x, s.z - n.z); }
      else if (n.guide && s.lead) { const l = s.lead, left = Math.hypot(l.path.at(-1)[0] - n.x, l.path.at(-1)[1] - n.z); if (far < 6.5 || l.path.length === 1) { [tx, tz] = l.path[0]; want = 5.1; if (Math.hypot(tx - n.x, tz - n.z) < (l.path.length > 1 ? 1 : 0.4)) { l.path.shift(); if (!l.path.length) { s.lead = null; n.hx = n.x; n.hz = n.z; want = 0; } } } else face = Math.atan2(s.x - n.x, s.z - n.z); if (left < 0.5) want = 0; }
      else if (n.guide) { if (far > 3.6 && play && !s.room && !open) { tx = s.x; tz = s.z; want = clamp((far - 2.2) * 1.6, 0, 6.6); } else face = Math.atan2(s.x - n.x, s.z - n.z); }
      else if (n.skate) { const a = t * 0.55, [lx, lz] = s.game ? [Math.sin(a) * 5.4, Math.cos(a) * 5.4] : [Math.sin(a) * 4, Math.sin(a * 2) * 2.6]; tx = pond.x + lx; tz = pond.z + lz; want = 3; slide = 1; }
      else if (n.ring) { n.a += (dt * n.ring * 1.1) / 10; if (far > 2.6) { tx = Math.sin(n.a) * 11.2; tz = Math.cos(n.a) * 11.2; want = 1.7; if (Math.hypot(tx - n.x, tz - n.z) > 4) want = 3.4; } else { n.a -= (dt * n.ring * 1.1) / 10; face = Math.atan2(s.x - n.x, s.z - n.z); } }
      else if (n.roam) { n.wait -= dt; if (n.wait < 0) { n.wait = 3 + Math.random() * 5; n.tx = n.hx + (Math.random() - 0.5) * n.roam * 2; n.tz = n.hz + (Math.random() - 0.5) * n.roam * 2; } if (far < 2.8) face = Math.atan2(s.x - n.x, s.z - n.z); else { tx = n.tx; tz = n.tz; want = 1.3; } }
      else if (Math.hypot(n.hx - n.x, n.hz - n.z) > 0.3) { tx = n.hx; tz = n.hz; want = 3.6; } else { n.x = n.hx; n.z = n.hz; face = far < 5 && !n.sit ? Math.atan2(s.x - n.x, s.z - n.z) : n.turn; }
      const l = Math.hypot(tx - n.x, tz - n.z); if (want && l > 0.25) { const v0 = Math.min(want, l * 4); n.v += (v0 - n.v) * Math.min(1, dt * 7); n.x += ((tx - n.x) / l) * n.v * dt; n.z += ((tz - n.z) / l) * n.v * dt; face = Math.atan2(tx - n.x, tz - n.z); if (!n.skate && !n.room) [n.x, n.z] = collide(solids, n.x, n.z, 0.3); } else { n.v *= 1 - Math.min(1, dt * 8); if (n.run) { face = Math.atan2(s.x - n.x, s.z - n.z); if (n.man.s.cheer < 0.4) { n.man.cheer(1.2); if (Math.random() < 0.6) n.man.jump(); } } }
      const nearRoom = n.room ? s.room === n.room : !s.room, flying = n.id === "noel" && s.fly > 0; n.man.group.visible = nearRoom && far < 70 && Math.hypot(n.x - s.eye.x, n.z - s.eye.z) > 2.1; n.mark.visible = n.man.group.visible && !n.met && !open && play && far < 24 && !flying; n.blob.visible = nearRoom && !flying; n.face = face; if (!n.man.group.visible) continue;
      n.man.step(dt, t + n.voice, n.v, face, { slide, talk: talking && s.talk > 0, lift: n.lantern ? 1 : 0, sit: n.sit && !n.run && n.v < 0.3 ? 1 : 0 }); n.man.group.position.x = n.x; n.man.group.position.z = n.z; n.blob.position.x = n.x; n.blob.position.z = n.z; n.mark.position.set(n.x, 2.3 * (n.look.size || 1) + 0.15 + Math.sin(t * 3 + n.voice) * 0.06 + (n.look.hat === "elf" || n.look.hat === "guard" ? 0.3 : 0), n.z);
      if (n.light) { n.man.arms[0].getWorldPosition(a3); n.light.position.set(a3.x, a3.y - 0.35, a3.z); n.light.material.opacity = 0.7 + Math.sin(t * 9) * 0.08; }
    }
    s.talk = Math.max(0, (s.talk || 0) - dt);
    // Tí starts snowball fights
    { const k = who("ti"), far = Math.hypot(k.x - s.x, k.z - s.z); if (play && !open && !s.room && !k.run && far < 10 && far > 2.6) { k.next = (k.next ?? 3) - dt; if (k.next < 0) { k.next = 3.2 + Math.random() * 2.5; k.man.toss(); throwTo(new THREE.Vector3(s.x + s.vx * 0.35, 0.95, s.z + s.vz * 0.35), null, new THREE.Vector3(k.x, 1.2, k.z), "ti"); } } }
    // The dog
    { const far = Math.hypot(dog.x - s.x, dog.z - s.z), go = dog.follow && !s.room && far > 2.1; let face = far < 6 ? Math.atan2(s.x - dog.x, s.z - dog.z) : dog.face; if (go) { const v0 = clamp((far - 1.6) * 2.4, 0, 6.6); dog.v += (v0 - dog.v) * Math.min(1, dt * 5); dog.x += ((s.x - dog.x) / far) * dog.v * dt; dog.z += ((s.z - dog.z) / far) * dog.v * dt; [dog.x, dog.z] = collide(solids, dog.x, dog.z, 0.28); face = Math.atan2(s.x - dog.x, s.z - dog.z); } else dog.v *= 1 - Math.min(1, dt * 8); dog.face = face; dog.group.visible = dog.blob.visible = !s.room; dog.step(dt, t, dog.v, face); dog.group.position.set(dog.x, 0, dog.z); dog.blob.position.x = dog.x; dog.blob.position.z = dog.z; }
    // The sleigh takes off
    if (s.fly) { s.fly += dt; const n = who("noel"), k = s.fly, up = Math.min(1, k / 3), down = clamp((21 - k) / 3, 0, 1), e = Math.min(up * up, down * down), a = 0.8 + Math.max(0, k - 1.4) * 0.34, r = 7.3 + e * 21; if (k < 1.4) sparks.emit(7, 0.4, 2, 2, 1.6, "#ffe9a8", { life: 0.8, size: 0.12, up: 1 }); const x = Math.sin(a) * r, z = Math.cos(a) * r, y = e * 13; if (k > 21) { s.fly = 0; v.sleigh.position.set(7.2, 0, 1.4); v.sleigh.rotation.set(0, 0.35, 0); n.x = n.hx; n.z = n.hz; } else if (k > 1.4) { v.sleigh.position.set(x, y, z); v.sleigh.rotation.set(-0.25 * (up < 1 ? 1 : down < 1 ? -0.7 : 0.05), a + PI / 2, 0.18 * e); n.man.group.position.set(x, y + 0.75, z); n.man.group.rotation.y = a + PI / 2; n.man.s.turn = a + PI / 2; if (n.man.s.wave < 0.4) n.man.wave(); sparks.emit(x - Math.cos(a) * 1.4, y + 0.4, z + Math.sin(a) * 1.4, 2, 0.6, BULBS[Math.floor(t * 9) % 5], { fall: 0.8, life: 1.6, size: 0.24 }); if (Math.floor(k * 0.5) !== Math.floor((k - dt) * 0.5)) sound.sleigh(); } }
    // Snowballs, hats, bells, gifts
    balls.forEach((b) => { if (b.t >= 1) return; b.t = Math.min(1, b.t + dt / b.time); b.m.position.lerpVectors(b.from, b.to, b.t); b.m.position.y += Math.sin(b.t * PI) * b.high; if (b.t === 1) { b.m.visible = false; hit(b); } });
    targets.forEach((q) => { if (q.kind === "man") { q.o.scale.y += (1 - q.o.scale.y) * Math.min(1, dt * 8); if (q.vy || q.hat.position.y > 1.9) { q.vy -= 9 * dt; q.hat.position.y += q.vy * dt; q.hat.rotation.z = (q.hat.position.y - 1.9) * 2.2; if (q.hat.position.y <= 1.9) { q.hat.position.y = 1.9; q.hat.rotation.z = 0; q.vy = 0; } } } else if (q.kind === "bell") { q.swing += ((s.won ? 0.25 : 0.55) - q.swing) * dt * 0.8; q.pivot.rotation.z = Math.sin(t * (1.9 + q.i * 0.45) + q.i) * q.swing * 0.62; q.o.getWorldPosition(a3); q.glow.position.set(a3.x, a3.y - 0.4, 5.8); q.glow.material.opacity = q.lit ? 0.95 : 0.2 + Math.sin(t * 3) * 0.08; q.glow.scale.setScalar(q.lit ? 4.4 : 2.6); } else if (q.kind === "box") q.o.scale.lerp(a3.set(1, 1, 1), Math.min(1, dt * 5)); });
    v.spin.forEach((o) => { o.rotation.y = t * 0.8; }); v.topGlow.material.opacity = 0.35 + Math.min(1, whole.r / 12) * 0.5;
    const camping = placeOf("fire"); v.flames.forEach((f, i) => { const k = (t * 0.9 + i / 7) % 1; f.position.set(camping.x + Math.sin(i * 2.4 + t * 2) * 0.2 * (1 - k), 0.35 + k * 1.5, camping.z + Math.cos(i * 1.7 + t) * 0.2 * (1 - k)); f.scale.setScalar(1.7 * (1 - k) + 0.2); f.material.opacity = 0.95 * (1 - k); }); v.blaze.material.opacity = 0.42 + Math.sin(t * 11) * 0.05 + Math.sin(t * 17) * 0.04; camp.intensity = 26 + Math.sin(t * 13) * 4 + Math.sin(t * 7) * 3; if (Math.random() < dt * 7 && !s.room) sparks.emit(camping.x, 1, camping.z, 1, 0.5, "#ffb04a", { fall: -1.6, life: 1.8, size: 0.09, up: 1 });
    if (Math.random() < dt * 6 && !s.room) sparks.emit(...v.smoke[Math.floor(Math.random() * v.smoke.length)], 1, 0.2, "#aab3d6", { fall: -0.5, life: 3.4, size: 0.9, solid: 0.5, dim: 0.3 });
    // Boards in a shop appear out of smoke, one after another
    if (s.room) v.posters[s.room].forEach((q, i) => { const was = q.k ?? 0; q.k = was + dt; const e = clamp((q.k - 0.5 - i * 0.22) / 0.8, 0, 1); if (e > 0 && e < 1) { if (was < 0.5 + i * 0.22 + 0.05 && q.k >= 0.5 + i * 0.22 + 0.05) sound.note(i, 0.6); if (Math.random() < dt * 40) sparks.emit(q.x, 1.9, q.z, 2, 1.3, "#e9e4ff", { fall: -0.4, life: 0.9, size: 0.55, solid: 0.5, dim: 0.5 }); } q.o.material.opacity = e; q.o.scale.setScalar(0.72 + e * 0.28); q.glow.material.opacity = e * (0.28 + Math.sin(t * 1.4 + i) * 0.05); });
    // Catching stars on the ice
    if (s.game) { const g = s.game; g.left -= dt; prize.visible = prizeCore.visible = true; prize.position.set(g.x, 0.9 + Math.sin(t * 4) * 0.12, g.z); prizeCore.position.copy(prize.position); prizeCore.rotation.y = t * 3; prize.scale.setScalar(1.9 + Math.sin(t * 8) * 0.2); if (Math.hypot(g.x - s.x, g.z - s.z) < 0.95) { g.score += 1; sound.note(g.score, 0.8); buzz(18); sparks.emit(g.x, 0.9, g.z, 44, 2.8, BULBS[g.score % 5], { life: 1, size: 0.13, up: 1.5 }); g.next(); } if (Math.ceil(g.left) !== g.shown) { g.shown = Math.ceil(g.left); on.star(g.score, Math.max(0, g.shown)); } if (g.left <= 0 || Math.hypot(s.x - pond.x, s.z - pond.z) > pond.r + 3) { s.game = null; prize.visible = prizeCore.visible = false; hero.cheer(2); sound.win(); on.star(g.score, 0, true); } }
    s.party = Math.max(0, s.party - dt); s.shell -= dt; if (s.party && s.shell < 0 && !s.room) { s.shell = 0.3 + Math.random() * 0.8; firework(); }

    // What can be touched from here
    let best = null, least = 9; if (play && !open && !s.warp && !s.game) for (const q of targets) { if (!q.reach || (q.room ? q.room !== s.room : s.room)) continue; if (q.id === "noel" && s.fly) continue; const [x, z] = spotOf(q), far = Math.hypot(x - s.x, z - s.z); if (far > q.reach) continue; const score = far + Math.abs(near(s.face, Math.atan2(x - s.x, z - s.z)) - s.face) * 0.55 + (q.npc?.guide ? 1.4 : 0); if (score < least) { least = score; best = q; } }
    if (best !== s.near) { s.near = best; on.near(best && { kind: best.kind, id: best.id }); }

    // Camera
    const head = 1.35 + hero.height * 0.35; let dist = s.zoom, pitch = s.pitch; s.held = Math.max(0, s.held - dt);
    if (s.mode === "intro") { s.yaw = PI + PI + 0.42 + Math.sin(t * 0.25) * 0.22; dist = phone ? 5.6 : 3.7; pitch = 0.06; s.face = s.yaw + PI - 0.3; } else if (open && s.panel.x !== undefined && !s.room) { const a = Math.atan2(s.panel.x - s.x, s.panel.z - s.z); s.yaw += (near(s.yaw, a + 0.55) - s.yaw) * Math.min(1, dt * 3.2); dist = phone ? 6 : 4.4; pitch = 0.16; } else if (s.room) { if (!s.held) s.yaw += (near(s.yaw, placeOf(s.room).turn + PI) - s.yaw) * Math.min(1, dt * 2.4); dist = 4.6; } else if (!s.held && speed > 0.6 && pace) { const off = near(s.yaw, s.face) - s.yaw; if (Math.abs(off) < 2.5) s.yaw += off * Math.min(1, dt * (s.path.length ? 2 : 1.1)); }
    if (s.mode === "wake") { s.turnAt = Math.min(1, (s.turnAt || 0) + dt * 0.42); const e = s.turnAt * s.turnAt * (3 - 2 * s.turnAt); s.yaw = s.yaw0 + (near(s.yaw0, PI) - s.yaw0) * e; dist = 3.7 + e * 1; pitch = 0.06 + e * 0.17; s.wake = e; if (e >= 1) { s.mode = "play"; s.yaw = PI; on.spot(null); } }
    let eye = null; for (const k of [1, 0.8, 0.62, 0.45, 0.3]) { const d = dist * k, c = Math.cos(pitch) * d; eye = a3.set(s.x - Math.sin(s.yaw) * c, head + Math.sin(pitch) * d + 0.25, s.z - Math.cos(s.yaw) * c); if (s.room) { const p = placeOf(s.room), [lx, lz] = into(p, eye.x, eye.z), [ox, oz] = out(p, clamp(lx, -4.6, 4.6), clamp(lz, -5, 6.75)); eye.set(ox, Math.min(4.2, eye.y + 0.35), oz); break; } const [cx, cz] = collide(solids, eye.x, eye.z, 0.45); if (Math.hypot(cx - eye.x, cz - eye.z) < 0.05 || (eye.y > 3.6 && k < 1)) break; }
    if (s.cut) { s.eye.copy(eye); } s.eye.lerp(eye, Math.min(1, dt * 9)); camera.position.copy(s.eye); const ahead = b3.set(s.x + Math.sin(s.yaw) * (s.mode === "intro" ? 0 : 1.2), head + (s.room ? 0.35 : 0.2), s.z + Math.cos(s.yaw) * (s.mode === "intro" ? 0 : 1.2)); if (s.cut) { s.aim.copy(ahead); s.cut = false; } s.aim.lerp(ahead, Math.min(1, dt * 10)); camera.lookAt(s.aim); if (s.shake > 0.01) { s.shake *= Math.exp(-dt * 5); camera.rotateZ(Math.sin(t * 40) * 0.02 * s.shake); }
    s.shift += (((open || s.mode === "intro") ? 1 : 0) - s.shift) * Math.min(1, dt * 3); camera.setViewOffset(W, H, phone ? 0 : (s.mode === "intro" ? 0 : 1) * s.shift * W * 0.15, phone ? s.shift * H * (s.mode === "intro" ? 0.08 : 0.2) : 0, W, H);
    // Air and light
    const inside = s.room ? 1 : 0; s.warm += (inside - s.warm) * Math.min(1, dt * 6); if (s.warp) s.warm = s.warp.t < 0.5 ? s.warm : inside; const w = s.warm, k = s.warp ? Math.sin(Math.min(1, s.warp.t) * PI) ** 0.55 : 0; veil.mesh.visible = k > 0.01; veil.u.k.value = k; veil.u.time.value = t; veil.u.warm.value = s.warp?.room ? 1 : 0;
    snow.u.amount.value = 1 - w; snow.mesh.visible = w < 0.95; snow.u.eye.value.copy(s.eye); snow.u.time.value = t; lights.u.time.value = t; lights.u.party.value = Math.min(1, s.party); const life = Math.max(whole.r > 20 ? 1 : 0, found.size / 7); s.life = (s.life ?? 1) + (life - (s.life ?? 1)) * Math.min(1, dt * 0.8); sky.u.time.value = t; sky.u.aurora.value = 0.12 + s.life * 0.85; sky.u.hue.value = clamp(s.life * 1.3 - 0.2, 0, 1); sky.u.gold.value = Math.min(1, whole.r / 40) * 0.6; sky.mesh.position.copy(s.eye); disc.position.set(s.eye.x - 46, 46, s.eye.z - 112); disc.lookAt(s.eye); orb.position.copy(disc.position);
    scene.fog.color.copy(cool).lerp(rose, s.life * 0.55).lerp(warm, w * 0.8); sky.u.low.value.copy(scene.fog.color); hemi.intensity = 1.55 + s.life * 0.3; hemi.color.set("#b4c4ff").lerp(warm.clone().set("#ffe0b8"), w); moon.intensity = 1.5 - w * 1.2; lamp.position.set(s.x + Math.sin(s.face) * 0.8, 2.9, s.z + Math.cos(s.face) * 0.8); lamp.intensity = 5 + w * 26; key.position.set(s.eye.x * 0.4 + s.x * 0.6, 2.4, s.eye.z * 0.4 + s.z * 0.6); moon.position.set(s.x - 9, 17, s.z + 9); moon.target.position.set(s.x, 0, s.z);
    const heat = clamp(1 - Math.hypot(s.x - camping.x, s.z - camping.z) / 11, 0, 1) * (1 - inside); sound.mix(0.25 + (1 - inside) * 0.75, heat, t); sparks.step(dt);
  };
  const frame = (now) => {
    raf = 0; if (dead) return; raf = requestAnimationFrame(frame); const real = (now - last) / 1000 || 0.016; last = now; let dt = Math.min(0.1, real); while (dt > 0.0005) { const part = Math.min(dt, 1 / 30); step(part); dt -= part; } renderer.render(scene, camera); on.tick?.(s, guide);
    if (real < 0.2) { slow = slow * 0.96 + (real > 0.036 ? 0.04 : 0); if (slow > 0.6 && ratio > 0.8) { ratio *= 0.82; slow = 0; size(); } } // struggling machine: fewer pixels first
  };
  const size = () => { W = el.clientWidth || 1; H = el.clientHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); for (const u of [snow.u, lights.u, sparks.u]) u.dpr.value = ratio * Math.max(0.62, H / 900); veil.u.ratio.value = W / H; };
  const run = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } }, stop = () => { cancelAnimationFrame(raf); raf = 0; }, seen = () => (document.hidden ? stop() : run());
  if (kept) { kept.found.forEach((id) => discover(id, true)); if (found.size === 7) whole.r = whole.to = 95; else whole.r = whole.to = kept.won ? 13.5 : 0; aura.r = aura.to = 6.5; Object.assign(s, { mode: "play", x: kept.x, z: kept.z, yaw: kept.yaw, face: kept.yaw, pitch: 0.24, wake: 1, life: found.size / 7, won: Boolean(kept.won), bells: kept.won ? 3 : 0 }); if (kept.won) v.bells.forEach((b) => { b.lit = true; }); guide.x = s.x + 1.5; guide.z = s.z + 1.5; }
  size(); s.cut = true; step(1 / 60); renderer.compile(scene, camera); renderer.render(scene, camera); document.addEventListener("visibilitychange", seen); run(); requestAnimationFrame(on.ready);
  const throwAt = (x, y) => { const f = find(x, y); let to = f?.at.clone(); if (!to) { ray.setFromCamera(point.set(x, y), camera); const { origin: o, direction: d } = ray.ray, k = (5.6 - o.z) / d.z; to = k > 0 && k < 22 && o.z > 5.6 ? o.clone().addScaledVector(d, k) : o.clone().addScaledVector(d, 13); if (to.y < 0.05) to = o.clone().addScaledVector(d, -o.y / d.y); } s.face = Math.atan2(to.x - s.x, to.z - s.z); hero.toss(); throwTo(to, f?.target, new THREE.Vector3(s.x + Math.cos(s.face) * -0.3, 1.45 + hero.height, s.z + Math.sin(s.face) * 0.3)); };
  const api = {
    size, state: s, hero, wear: (l) => hero.wear(l), sound: (x) => sound.set(x), note: (i) => sound.note(i), blip: () => sound.pop(), say: (id, n) => { const w = who(id); if (w) { sound.say(w.voice, n); s.talk = n * 0.09; } }, puff: () => sound.puff(),
    /** From the greeting into the game: the colour drains away and the camera turns round. */
    begin() { s.mode = "wake"; s.yaw0 = s.yaw; whole.to = 0; aura.to = 6.5; hero.wave(); sound.fade(); buzz(40); },
    move(x, y, fast) { s.in.x = x; s.in.y = y; s.in.run = fast; }, turn(x, y) { s.yaw -= x; s.pitch = clamp(s.pitch + y, -0.05, 0.95); s.held = 2.2; }, near: (k) => { s.zoom = clamp(s.zoom * k, 2.7, 9); }, jump() { if (s.mode === "play" && hero.jump()) { sound.pop(); buzz(8); } }, act() { if (s.near) { meet(s.near); return true; } return false; },
    /** The open panel, so that the camera can frame who is speaking. */
    panel(p) { const t = p && targets.find((q) => q.kind === p.kind && q.id === p.id), at = t && t.kind !== "poster" ? spotOf(t) : []; s.panel = p && { ...p, x: at[0], z: at[1] }; },
    hover: (x, y) => { const f = find(x, y); return f ? f.target.kind : ""; }, throwAt, flick(x, y) { const a = s.yaw - Math.atan2(x, y); walk(s.x + Math.sin(a) * 5, s.z + Math.cos(a) * 5); s.path = s.path.slice(-1); },
    /** A click or a tap: people and things are walked to and used, targets get snow, open ground is walked to. */
    tap(x, y) { if (s.mode !== "play" || s.warp) return; const f = find(x, y), t = f?.target; if (!t || ["man", "box", "bell"].includes(t.kind)) { if (t) throwAt(x, y); else { const g = ground(x, y); if (g && g.distanceTo(hero.group.position) < 26) { sparks.emit(g.x, 0.15, g.z, 10, 1, "#ffe9b8", { fall: 1, life: 0.6, size: 0.1 }); walk(g.x, g.z); } else throwAt(x, y); } return; } const [tx, tz] = spotOf(t); if (s.room || Math.hypot(tx - s.x, tz - s.z) < t.reach) meet(t); else walk(tx, tz, () => meet(t), t.reach - 0.35); },
    /** Dom walks ahead to a place; the visitor follows until they take over. */
    lead(id) { const go = () => { const [tx, tz] = door(id), end = [tx, tz]; s.lead = { path: route(guide.x, guide.z, ...end) }; s.follow = true; const back = Math.hypot(tx, tz), k = Math.max(0, (back - 1.5) / back); walk(tx * k, tz * k, () => { s.follow = false; }); }; if (s.room) { const p = placeOf(s.room), [ox, oz] = door(s.room); warp(ox, oz, p.turn, null, () => { guide.x = ox + 1; guide.z = oz + 1; go(); }); } else go(); },
    leave() { if (s.room) { const p = placeOf(s.room), [ox, oz] = door(s.room); sound.door(); warp(ox, oz, p.turn, null); } },
    stars() { const p = placeOf("pond"), next = () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 5; Object.assign(s.game, { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r }); }; warp(...out(p, 0, 2), p.turn + PI, null, () => { discover("pond"); s.game = { score: 0, left: 30, next }; next(); }); },
    bells() { warp(0, 14.5, PI, null); if (s.won) { v.bells.forEach((b) => { b.lit = false; }); s.bells = 0; } }, party() { s.party = 6; }, keep: () => ({ found: [...found], won: s.won, x: s.room ? door(s.room)[0] : s.x, z: s.room ? door(s.room)[1] : s.z, yaw: s.room ? placeOf(s.room).turn : s.yaw }),
    free() { dead = true; stop(); sound.set(false); sound.free(); document.removeEventListener("visibilitychange", seen); scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); renderer.dispose(); },
  };
  return api;
}
