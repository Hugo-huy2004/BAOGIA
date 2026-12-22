// The Christmas city at work: who lives there, what can be used, which game or feast is on. scene.js walks the visitor and draws; this file is asked once per frame.
import * as THREE from "three";
import { gift } from "../models";
import { buildBulbs, buildHalos } from "../fx";
import { buildCrowd } from "../crowd";
import { buildPerson } from "../people";
import { deer, shank, thigh } from "../sleigh";
import { out, part } from "../world";
import { buildBoards } from "./boards";
import { buildCity } from "./build";
import { PLAY } from "./games";
import { CITY, doorOf, GAMES, gameOf, spotOf } from "./plan";
import { buildToy } from "./toys";

const PI = Math.PI, BULBS = ["#ffd27a", "#ff5a4f", "#5fe08f", "#6db8ff", "#ff9ad5"];
const base = { skin: "#f7d3b2", hairTone: "#8a4a26", hair: "bob" };
/** What the visitor can wear; the last ones come out of presents. */
export const LOOKS = [null, { ...base, coat: "#1f9a63", trim: "#ffe08a", knit: "#e2434f", hat: "elf", hatTone: "#1f9a63" }, { ...base, coat: "#7d8ca6", trim: "#ffffff", knit: "#d92f45", hat: "santa", hatTone: "#d92f45" }, { ...base, coat: "#7d5a3c", trim: "#e8cf9a", knit: "#4a7fd6", hat: "hood", hatTone: "#8d6a48", pack: "#a5522f" }, { ...base, coat: "#7cc4f5", trim: "#ffffff", knit: "#ffffff", hat: "muffs", hatTone: "#ff8fa8" }, { ...base, coat: "#e2434f", trim: "#ffd23f", knit: "#ffd23f", hat: "scarf", hatTone: "#e2434f", hair: "long", hairTone: "#2b1d18" }, { ...base, ginger: true, coat: "", trim: "#fff6e6", knit: "" }, { ...base, coat: "#4b3fa8", trim: "#7dffd0", knit: "#ff9ad5", hat: "beanie", hatTone: "#2f9e8f" }];
const TOYS = { sled: "goose", lads: "nisse", kubb: "mouseBoy", almond: "mouseGirl", ski: "penguin", dash: "duck" };

export function createCity(ctx) {
  const { scene, stuff, shine, air, hero, heroLook, s, sparks, sound, on, words, slides, films, firework } = ctx, boards = buildBoards({ slides, films, note: words.boardNote, duck: (k) => sound.duck(k) }), city = buildCity(scene, { stuff, shine, words, screen: boards.material, slides }), { group, solids, targets } = city;
  const lights = buildBulbs(city.bulbs, air), haze = buildHalos(city.halos, air); group.add(lights.mesh, haze);
  const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-PI / 2), ctx.blob, 60), spot3 = new THREE.Matrix4(); shade.frustumCulled = false; shade.renderOrder = 1; group.add(shade);
  // Hosts, Santa, the gnome with presents
  const people = GAMES.map((g) => { const [x, z] = out(g, 1.35, 0.3), who = TOYS[g.id] ? buildToy(TOYS[g.id], stuff, TOYS[g.id] === "nisse" ? 0.85 : 1.05) : buildPerson(g.id === "tug" ? { coat: "#da251d", trim: "#ffdd00", knit: "#ffdd00", hat: "beanie", hatTone: "#da251d", hair: "short", hairTone: "#2b1d18", skin: "#eab58c", size: 0.85 } : { coat: "#ff4f9a", trim: "#ffd23f", knit: "#33c3b5", hair: "long", hairTone: "#2b1d18", skin: "#c98d63", apron: "#fff6e4" }); return { id: g.id, kind: "game", who, x, z, turn: g.turn, voice: 380 + g.deg * 1.4 }; });
  const santa = { id: "santa", kind: "santa", who: buildPerson({ coat: "#d2202f", trim: "#ffffff", knit: "#ffffff", hat: "santa", hatTone: "#d2202f", hair: "short", hairTone: "#ffffff", skin: "#f3bf9d", beard: "#ffffff", size: 1.3 }), x: city.santa.x, z: city.santa.z, turn: city.santa.turn, sit: true, voice: 150 }, [gx, gz] = [CITY.x + 5.4, CITY.z - 8.2]; const giver = { id: "giver", kind: "giver", who: buildToy("tomte", stuff), x: gx, z: gz, turn: PI, voice: 520 }; people.push(santa, giver); people.forEach((p) => { group.add(p.who.group); if (!p.sit) solids.push({ x: p.x, z: p.z, r: 0.42 }); });
  const sack = new THREE.Mesh(gift(0.8, 0.8, "#2a8a58", "#ffd23f"), stuff); sack.position.set(gx + 1.1, 0, gz + 0.3); group.add(sack);
  const point = (kind, id, x, z, reach) => { const t = { o: new THREE.Object3D(), kind, id, x, z, reach, city: true }; targets.push(t); return t; }; people.forEach((p) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.2).translate(0, 1, 0)); o.visible = false; p.who.group.add(o); targets.push({ o, kind: p.kind, id: p.id, npc: p, x: p.x, z: p.z, reach: p.sit ? 3.4 : 3.3, city: true }); });
  for (const id of ["calendar", "wardrobe", "church"]) point(id, id, ...doorOf(id), 3); point("goat", "goat", CITY.x, CITY.z, 5.6);
  // Townspeople: the same neighbours, standing round their own square
  const local = solids.map((q) => ({ ...q, z: q.z - CITY.z, x: q.x - CITY.x })), crowd = buildCrowd(13, local, () => {}, []); crowd.mesh.position.set(CITY.x, 0, CITY.z); crowd.scatter(); group.add(crowd.mesh); const herd = crowd.list.map((q) => ({ q, r: 0.47 * q.size, w: 1 }));

  // A reindeer to ride. Hold Space and it climbs
  const mount = new THREE.Group(), legs = []; mount.add(new THREE.Mesh(deer(), stuff)); for (let l = 0; l < 4; l += 1) { const hip = new THREE.Group(), knee = new THREE.Group(); hip.position.set(l % 2 ? 0.13 : -0.13, 0.86, l < 2 ? 0.36 : -0.38); knee.position.y = -0.4; hip.add(new THREE.Mesh(thigh(), stuff), knee); knee.add(new THREE.Mesh(shank(), stuff)); mount.add(hip); legs.push([hip, knee]); }
  mount.scale.setScalar(1.25); const stable = { x: -5.2, z: CITY.z - 9.6, turn: 0.7 }; mount.position.set(stable.x, 0, stable.z); mount.rotation.y = stable.turn; group.add(mount); const saddle = point("deer", "deer", stable.x, stable.z, 3); let riding = false, trot = 0;
  // A Lucia procession: white gowns, candles
  const lucia = Array.from({ length: 7 }, (_, i) => { const who = buildPerson({ coat: "#fdfaf2", trim: "#ffffff", knit: i ? "#ffffff" : "#e2434f", hair: "long", hairTone: ["#e8b866", "#8a4a26", "#2b1d18"][i % 3], skin: ["#f7d3b2", "#c98d63", "#f4c9a4"][i % 3], size: i ? 0.84 : 0.98 }); who.group.visible = false; group.add(who.group); return who; }), flames = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(45), 3)), new THREE.PointsMaterial({ size: 0.42, map: ctx.halo, color: "#ffd27a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); flames.visible = false; flames.frustumCulled = false; group.add(flames);
  const parcels = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(gift(0.6, 0.6, BULBS[(i + 1) % 5], "#fff6e4"), stuff); m.visible = false; group.add(m); return { m, y: -1 }; });

  const api = { solids, targets, ride: null, group, get riding() { return riding; }, view: () => s.view || 0, boards, people, sit: () => riding };
  let fest = null, wait = 45, order = 0, shown = "", beat = 0, tick = 0;
  const FESTS = ["gifts", "lucia", "dance"];
  const pose = (x, y, z, face, v, opts = {}) => { const d = ctx.dt(); hero.step(d, s.t, v, face, opts); hero.group.position.set(x, y + hero.height, z); if (opts.lean !== undefined) hero.group.rotation.set(0, hero.s.turn, 0); if (opts.lean) hero.group.rotateX(opts.lean); s.x = x; s.y = y; s.z = z; s.vx = s.vz = 0; };
  const hint = (i) => { if (api.ride) api.ride.tip = i; };
  /** Begins a game: a curtain of snow, then three, two, one. */
  const start = (id) => { if (s.warp) { setTimeout(() => start(id), 250); return; } api.down(); const put = [], game = PLAY[id]({ add: (m) => { put.push(m); scene.add(m); return m; }, stuff, s, hero, sparks, sound, solids, pose, view: api.view, hint, say: () => {}, toast: (n) => on.plus(n), done: (score, why) => finish(id, score, why) }); put.forEach((m) => { m.visible = false; }); Object.assign(game, { id, put, tip: 0, limit: game.left });
    const [x, z, face] = game.start(); ctx.warp(x, z, face, null, () => {}, () => { put.forEach((m) => { m.visible = true; }); api.ride = game; s.cut = true; s.yaw = face; if (game.move && !game.free) game.move(0.001, s.t); on.play(id); }); };
  const clear = () => { const game = api.ride; if (!game) return; game.end?.(); game.put.forEach((m) => { scene.remove(m); m.traverse?.((o) => { o.geometry?.dispose(); }); }); hero.group.rotation.set(0, s.face, 0); hero.group.visible = true; hero.s.turn = s.face; api.ride = null; s.y = 0; s.vx = s.vz = 0; };
  const finish = (id, score, why) => { const game = api.ride; if (!game || game.over) return; game.over = true; const win = score >= gameOf(id).medal[0]; if (win) { sound.win(); hero.cheer(3); s.party = Math.max(s.party, 7); } else { sound.fade(); } setTimeout(() => { if (api.ride === game) leave(id); on.hud(null); on.result({ id, score, why }); }, win ? 1500 : 900); };
  const leave = (id) => { const [x, z] = doorOf(id); on.hud(null); on.play(null); if (api.ride) api.ride.over = true; sound.puff(); if (s.warp) { clear(); s.x = x; s.z = z; } else ctx.warp(x, z, gameOf(id).turn + PI, null, null, clear); };
  const quit = () => { if (api.ride) leave(api.ride.id); };

  Object.assign(api, { start, quit, clear, wear(i) { hero.wear(LOOKS[i] || heroLook); sparks.emit(s.x, 1.2, s.z, 60, 3, BULBS[i % 5], { life: 1.2, size: 0.16, up: 2 }); sound.wave(i % 7); hero.cheer(1.4); },
    go(id) { const home = id === "home", [x, z] = home ? city.santa.front : doorOf(id), p = home ? city.home : spotOf(id); ctx.warp(x, z, id === "goat" ? 0 : p.turn + PI, null); },
    enter() { ctx.warp(0, 47, 0, null); },
    down() { if (!riding) return; riding = false; s.alt = 0; s.lift = false; stable.x = s.x; stable.z = s.z; stable.turn = s.face; saddle.x = s.x; saddle.z = s.z; hero.group.rotation.x = 0; on.play(null); },
    use(t) { if (t.kind === "deer") { riding = true; s.alt = 0; sound.sleigh(); sound.ho(); on.play("deer"); return true; } if (t.npc?.who) { t.npc.who.wave(); sound.say(t.npc.voice, 6); } return false; },
    lit(x) { lights.u.dpr.value = x; }, talk(id, long = 2.6) { const p = people.find((q) => q.id === id); if (p) { p.talk = long; if (long === 2.6) sound.say(p.voice, 14); } }, give() { sparks.emit(gx + 1.1, 0.8, gz + 0.3, 120, 5, "#ffd23f", { life: 1.6, size: 0.2, up: 3 }); sound.win(); giver.who.cheer(2); hero.cheer(2); },
    key(code) { const g = api.ride; if (g && !g.over && g.wait <= 0) { const did = g.key?.(code); if (did === "toss") hero.toss(); } else if (!g && code === "Space" && fest?.id === "dance") { const off = Math.abs(((s.t * 2) % 1) - 0.5); if (Math.hypot(s.x - CITY.x, s.z - CITY.z) < 9 && fest.last !== Math.floor(s.t * 2)) { fest.last = Math.floor(s.t * 2); if (off < 0.24) { fest.n += 1; sound.note(fest.n % 7, 0.6); sparks.emit(s.x, 1, s.z, 24, 3, BULBS[fest.n % 5], { life: 0.9, size: 0.15, up: 1.5 }); } } } },
    /** The mount under the visitor: returns how fast it goes. */
    mount(dt, held) { if (!riding) return 0; s.alt = Math.max(0, Math.min(11, (s.alt || 0) + (held ? 5.2 : -4.2) * dt)); return 10.5; },
    step(dt, t, real) {
      const far = s.z < 25 && !api.ride; group.visible = !api.ride?.wild; crowd.mesh.visible = !far; if (far) { people.forEach((p) => { p.who.group.visible = false; }); lights.u.party.value = Math.min(1, s.party); boards.step(dt, Math.min(...city.boards.map((b) => Math.hypot(b.x - s.x, b.z - s.z)))); return; } const wild = api.ride?.wild; if (!wild) { city.step(dt, t); lights.u.party.value = Math.min(1, s.party); }
      boards.step(dt, wild ? 999 : Math.min(...city.boards.map((b) => Math.hypot(b.x - s.x, b.z - s.z)))); if (wild) { fest && close(); return game(dt, t, real); }
      let n = 0; const blob = (x, z, k) => { shade.setMatrixAt(n, spot3.makeScale(k, 1, k).setPosition(x, 0.085, z)); n += 1; };
      people.forEach((p, i) => { const d = Math.hypot(p.x - s.x, p.z - s.z); p.talk = Math.max(0, (p.talk || 0) - dt); p.who.group.visible = d < 55 && Math.hypot(p.x - s.eye.x, p.z - s.eye.z) > 1.4 && !(api.ride && !api.ride.free && api.ride.id === p.id); if (p.who.group.visible) { p.who.step(dt, t + i * 3, 0, !p.sit && d < 7 ? Math.atan2(s.x - p.x, s.z - p.z) : p.turn, { sit: p.sit ? 1 : 0, talk: p.talk > 0 }); p.who.group.position.x = p.x; p.who.group.position.z = p.z; if (p.sit) p.who.group.position.y = 0.42; if (d < 9 && !p.hello) { p.hello = true; p.who.wave(); } if (d > 16) p.hello = false; } blob(p.x, p.z, p.sit ? 0 : 0.9); });
      const eye = { x: s.eye.x - CITY.x, z: s.eye.z - CITY.z }, me = { x: s.x - CITY.x, z: s.z - CITY.z }; crowd.step(dt, t, [[eye, 1.8], [me, 0.9]], fest?.id === "dance" ? 0.6 : Math.min(1, s.party * 0.2)); part(herd, local); if (fest?.id === "dance") crowd.list.forEach((p, i) => { const a = (i / crowd.list.length) * PI * 2 + t * 0.35; p.x += (Math.sin(a) * 7.2 - p.x) * Math.min(1, dt * 2.5); p.z += (Math.cos(a) * 7.2 - p.z) * Math.min(1, dt * 2.5); p.face = a + PI / 2; }); crowd.list.forEach((p) => blob(p.x + CITY.x, p.z + CITY.z, p.size * 0.85));
      // The reindeer: waits, or carries
      { const v = riding ? Math.hypot(s.vx, s.vz) : 0, high = s.alt || 0; if (riding) { mount.position.set(s.x, high, s.z); mount.rotation.set(-Math.min(0.3, v * 0.02) * (high > 0.1 ? 1 : 0), s.face, 0); hero.group.position.y = high + 1.24 + Math.abs(Math.sin(trot)) * 0.07 * Math.min(1, v / 4); if (high > 0.2) sparks.emit(s.x, high + 0.3, s.z, 2, 0.7, "#ffe2a0", { fall: 0.8, life: 1.6, size: 0.2 }); } else { mount.position.set(stable.x, 0, stable.z); mount.rotation.set(0, stable.turn, 0); } trot += dt * (v * 1.3 + (high > 0.2 ? 5 : 0)); const k = Math.min(1, v / 4 + (high > 0.2 ? 0.6 : 0)); legs.forEach(([hip, knee], l) => { const w = trot + (l === 1 || l === 2 ? PI : 0); hip.rotation.x = -Math.sin(w) * 0.65 * k; knee.rotation.x = Math.max(0, Math.cos(w)) * 0.9 * k; }); mount.position.y += Math.abs(Math.sin(trot)) * 0.07 * k; if (!high && v > 3 && Math.floor(trot / PI) !== beat) { beat = Math.floor(trot / PI); sound.step("stone", 0.8); } blob(mount.position.x, mount.position.z, 1.7); }
      if (s.mode === "play" && s.z > 80 && !api.ride) feast(dt, t); else if (fest && api.ride) close(); while (n < 60) blob(0, 0, 0); shade.instanceMatrix.needsUpdate = true; if (Math.random() < dt * 7) sparks.emit(...city.smoke[Math.floor(Math.random() * city.smoke.length)], 1, 0.2, "#c3cbe8", { fall: -0.5, life: 3.2, size: 0.9, solid: 0.5, dim: 0.3 }); if (Math.random() < dt * 0.05 && s.party < 1) firework(); game(dt, t, real);
    },
    free() { api.ride?.end?.(); boards.free(); } });

  /** Every minute or so the square has a feast. */
  const close = () => { lucia.forEach((q) => { q.group.visible = false; }); flames.visible = false; parcels.forEach((q) => { q.m.visible = false; }); fest = null; wait = 55; on.fest(null); };
  const feast = (dt, t) => {
    if (!fest) { wait -= dt; if (wait < 0 && !s.panel) { const id = FESTS[order % 3]; order += 1; fest = { id, left: id === "gifts" ? 32 : 40, n: 0, near: 0 }; sound.bell(1); sound.wave(order); on.fest({ id, left: fest.left, n: 0, begin: true }); if (id === "gifts") parcels.forEach((q, i) => { q.y = 9 + i * 1.6; q.m.visible = false; }); } return; }
    fest.left -= dt; if (fest.id === "gifts") parcels.forEach((q, i) => { if (!q.m.visible) { const a = Math.random() * 6.28, r = 6 + Math.random() * 11; q.m.position.set(CITY.x + Math.sin(a) * r, 0, CITY.z + Math.cos(a) * r); q.m.visible = true; } q.y -= dt * (2.6 + (i % 3) * 0.5); q.m.position.y = Math.max(0, q.y); q.m.rotation.y = t + i; if (Math.random() < dt * 3 && q.y > 0) sparks.emit(q.m.position.x, q.y + 0.6, q.m.position.z, 1, 0.3, BULBS[i % 5], { fall: 0.3, life: 1, size: 0.18 }); if (q.y < 1.8 && Math.hypot(q.m.position.x - s.x, q.m.position.z - s.z) < 1.25) { fest.n += 1; sound.note(fest.n % 7, 0.7); sparks.emit(q.m.position.x, 1, q.m.position.z, 34, 3.4, BULBS[i % 5], { life: 1, size: 0.16, up: 1 }); q.y = 11 + Math.random() * 5; q.m.visible = false; } else if (q.y < -2.4) { q.y = 11 + Math.random() * 5; q.m.visible = false; } });
    if (fest.id === "lucia") { const p = flames.geometry.attributes.position; lucia.forEach((q, i) => { const a = PI + t * 0.13 - i * 0.12, x = CITY.x + Math.sin(a) * 12.4, z = CITY.z + Math.cos(a) * 12.4; q.group.visible = true; q.step(dt, t + i, 1.5, a + PI / 2, { lift: 1 }); q.group.position.x = x; q.group.position.z = z; q.arms[0].getWorldPosition(v3); p.setXYZ(i, v3.x + Math.cos(a) * 0.45, v3.y + 0.02 + Math.sin(t * 9 + i) * 0.02, v3.z - Math.sin(a) * 0.45); if (!i) for (let k = 0; k < 8; k += 1) p.setXYZ(7 + k, x + Math.sin(k * 0.785) * 0.3, 1.86 + hopY(t), z + Math.cos(k * 0.785) * 0.3); if (!i) fest.lead = [x, z]; }); p.needsUpdate = true; flames.visible = true; if (Math.hypot(fest.lead[0] - s.x, fest.lead[1] - s.z) < 5.5) { fest.near += dt; if (fest.near > 1.6) { fest.near = 0; fest.n += 1; sound.note(fest.n % 7, 1.1); sparks.emit(s.x, 1.4, s.z, 20, 1.6, "#ffd27a", { fall: -0.6, life: 1.6, size: 0.18 }); } } }
    if (fest.id === "dance" && Math.floor(t * 2) !== tick) { tick = Math.floor(t * 2); sound.step("wood", 0.7); sound.note([0, 2, 4, 2, 3, 4, 5, 4][tick % 8], 0.35); }
    const sign = `${Math.ceil(fest.left)}:${fest.n}`; if (sign !== shown) { shown = sign; on.fest({ id: fest.id, left: Math.max(0, Math.ceil(fest.left)), n: fest.n }); } if (fest.left <= 0) { const { id, n } = fest; close(); s.party = 6; hero.cheer(2); on.fest({ id, end: true, n }); }
  };
  const v3 = new THREE.Vector3(), hopY = (t) => Math.abs(Math.sin(t * 3)) * 0.02;
  /** The running game: counting down, clock, what the page shows. */
  const game = (dt, t) => {
    const g = api.ride; if (!g) return; if (g.wait > 0) { const was = Math.ceil(g.wait); g.wait -= dt; const now = Math.ceil(g.wait); if (now !== was || !g.told) { g.told = true; if (now > 0) { on.show(now); sound.note(3 - now, 0.6); } else { on.show(0); sound.note(5, 1); } } g.idle = true; if (!g.free) { const keep = g.left; g.move(0, t); g.left = keep; } } else { g.idle = false; if (g.left !== undefined && !g.over) { const was = Math.ceil(g.left); g.left -= dt; if (g.left < 10 && Math.ceil(g.left) !== was) { sound.step("wood", 1.3); sound.note(g.left < 5 ? 6 : 4, 0.16); } } if (g.over && !g.wild) { if (!g.free) pose(s.x, 0, s.z, s.face, 0); } else g.move(dt, t); }
    if (!api.ride || g.over) return; tick += 1; const h = g.hud(), sign = `${h.score}|${h.lives}|${Math.ceil((g.left || 0) * 5)}|${Math.round((h.bar || 0) * 60)}|${g.tip}|${h.row}|${g.wait > 0}`; if (sign !== shown) { shown = sign; on.hud({ id: g.id, ...h, left: g.left === undefined ? null : Math.max(0, g.left), limit: g.limit, tip: g.tip }); }
  };
  return api;
}

