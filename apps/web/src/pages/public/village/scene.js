// The village itself: one street, three walk-through shops, a market, a gallery and the New Year square.
import * as THREE from "three";
import { buildHero } from "./hero";
import { buildBulbs, buildSky, buildSnow, buildSparks, buildVeil } from "./fx";
import { ball, box, canvas, DISPLAY, gift, glow, merge, paint, pine, roof, seeded, sign, slab, snowman, star, topHat, tube } from "./models";
import { END, indoors, SHOPS, sway } from "./route";
import { buildSound } from "./sound";

const BULBS = ["#ffd27a", "#ff5a4f", "#5fe08f", "#6db8ff", "#ffb347"];
const LOOK = { "hugo-one": ["#1c7f8c", "#f6efe0", "#17EAD9"], "hugo-story": ["#5b4bb5", "#f5e9ff", "#A76CF2"], "hugo-flow-plus": ["#b8443a", "#fff1d6", "#FFB05C"] };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function createVillage(el, { shops, stalls, works, phone, onPick, onGift, onReady }) {
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: !phone, powerPreference: "high-performance" });
  let ratio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75); renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = !phone; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(phone ? 62 : 50, 1, 0.1, 220); scene.fog = new THREE.Fog("#47508c", 22, 95);
  const stuff = new THREE.MeshLambertMaterial({ vertexColors: true }), shine = new THREE.MeshBasicMaterial({ vertexColors: true }), halo = glow();
  const bulbs = [], targets = [], rnd = seeded(77);
  const mesh = (list, material = stuff, x = 0, z = 0, turn = 0) => { const m = new THREE.Mesh(Array.isArray(list) ? merge(list) : list, material); m.position.set(x, 0, z); m.rotation.y = turn; m.castShadow = m.receiveShadow = material === stuff; scene.add(m); return m; };
  const picture = (map, w, h, x, y, z, turn = 0, lit = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE[lit ? "MeshBasicMaterial" : "MeshLambertMaterial"]({ map, transparent: true, toneMapped: !lit })); m.position.set(x, y, z); m.rotation.y = turn; scene.add(m); return m; };
  const shineAt = (x, y, z, size, color, strength = 0.5) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, opacity: strength, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); return s; };
  const string = (a, b, sag, n) => { for (let i = 0; i <= n; i += 1) { const t = i / n; bulbs.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t, BULBS[i % 5], 0.8]); } };

  // Light
  const sky = buildSky(), snow = buildSnow(phone ? 420 : 900), sparks = buildSparks(phone ? 700 : 1500), veil = buildVeil(); scene.add(sky.mesh, snow.mesh, sparks.mesh, veil.mesh);
  const hemi = new THREE.HemisphereLight("#a9bcff", "#6a6f9e", 1.7), moon = new THREE.DirectionalLight("#cfdcff", 1.5), lamp = new THREE.PointLight("#ffb765", 14, 16, 1.5); scene.add(hemi, moon, moon.target, lamp);
  if (!phone) { moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 50 }); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.04; }
  const orb = shineAt(-34, 40, -120, 30, "#dfe9ff", 0.5); orb.material.fog = orb.material.depthTest = false; orb.renderOrder = -4; const disc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 40), new THREE.MeshBasicMaterial({ color: "#fdf8e4", fog: false })); scene.add(disc);

  // Ground: a wide bed of snow and a cobbled lane that follows the bends
  { const g = new THREE.PlaneGeometry(130, 270, 44, 90).rotateX(-Math.PI / 2).translate(0, -0.03, -105), p = g.attributes.position; for (let i = 0; i < p.count; i += 1) { const far = Math.abs(p.getX(i) - sway(-p.getZ(i))); if (far > 9) p.setY(i, Math.min(5, (far - 9) * 0.11) + Math.sin(p.getX(i) * 0.5) * Math.cos(p.getZ(i) * 0.4) * 0.35); } g.computeVertexNormals(); mesh(paint(g, "#dfe8fb")); }
  { const list = [], stones = ["#8d8fa6", "#9da0b5", "#7f8199", "#aeb1c6"]; for (let d = -4; d < 189; d += 0.62) { if (indoors(d) > 0.1) continue; for (let c = -3; c <= 3; c += 1) { if (Math.abs(c) === 3 && rnd() < 0.45) continue; list.push(paint(new THREE.CylinderGeometry(0.25, 0.29, 0.07, 6).rotateY(rnd() * 3).translate(sway(d) + c * 0.56 + (Math.round(d / 0.62) % 2) * 0.28, 0.005 + rnd() * 0.02, -d), stones[Math.floor(rnd() * 4)])); } } const lane = mesh(list); lane.castShadow = false; }
  // Far hills
  for (let i = 0; i < 26; i += 1) { const a = (i / 26) * Math.PI * 2, h = 13 + rnd() * 17; const cone = new THREE.Mesh(new THREE.ConeGeometry(17 + rnd() * 10, h, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? "#39427c" : "#424c8a", fog: false })); cone.position.set(Math.cos(a) * 85, h / 2 - 3, -105 + Math.sin(a) * 135); scene.add(cone); }

  // Trees, houses and lamps line the lane
  { const free = []; for (let d = -8; d < 214; d += 2.1) for (const s of [-1, 1]) { const x = sway(d) + s * (11.5 + rnd() * 15); free.push([x, -d + rnd() * 2, 0.8 + rnd() * 1.1]); } const trees = new THREE.InstancedMesh(pine(), stuff, free.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); free.forEach(([x, z, k], i) => trees.setMatrixAt(i, m.compose(new THREE.Vector3(x, Math.min(5, Math.max(0, (Math.abs(x - sway(-z)) - 9) * 0.11)) - 0.1, z), q.setFromAxisAngle(up, rnd() * 6), new THREE.Vector3(k, k, k)))); trees.frustumCulled = false; scene.add(trees); }
  const smoke = [];
  const house = (x, d, turn, wall, top, i) => {
    const a = [], b = [], w = 4.6 + (i % 3) * 0.5, h = 3 + (i % 2) * 0.9, dep = 4.4; a.push(box(w, h, dep, 0, h / 2, 0, wall), slab([[-w / 2, h], [w / 2, h], [0, h + 2]], [], dep, dep / 2, wall)); roof(a, w + 0.5, 2.1, dep + 0.7, h - 0.05, 0, top);
    a.push(box(0.65, 1.7, 0.65, w * 0.28, h + 1.6, -0.6, "#8a5140"), box(0.8, 0.2, 0.8, w * 0.28, h + 2.5, -0.6, "#f7fbff"), box(1.05, 1.95, 0.12, 0, 0.98, dep / 2 + 0.03, "#6d2f2a"), ball(0.05, 0.36, 1, dep / 2 + 0.13, "#ffd27a"), paint(new THREE.TorusGeometry(0.26, 0.09, 8, 18).translate(0, 1.42, dep / 2 + 0.13), "#2a8a58"));
    for (const s of [-1, 1]) { b.push(box(0.85, 1, 0.08, s * w * 0.31, 1.75, dep / 2 + 0.02, "#ffc766")); a.push(box(1.05, 0.1, 0.24, s * w * 0.31, 1.2, dep / 2 + 0.1, "#f7fbff"), box(0.06, 1, 0.1, s * w * 0.31, 1.75, dep / 2 + 0.05, "#5b3a2a"), box(0.85, 0.06, 0.1, s * w * 0.31, 1.75, dep / 2 + 0.05, "#5b3a2a")); } b.push(paint(new THREE.CircleGeometry(0.34, 20).translate(0, h + 0.8, dep / 2 + 0.02), "#ffc766"));
    const z = -d; mesh(a, stuff, x, z, turn); mesh(b, shine, x, z, turn); const c = Math.cos(turn), n = Math.sin(turn), put = (px, py, pz) => [x + px * c + pz * n, py, z - px * n + pz * c];
    for (const s of [-1, 1]) for (let k = 0; k <= 7; k += 1) { const t = k / 7; bulbs.push([...put(s * (w / 2 + 0.35) * t, h + 2.02 - 2.2 * t, dep / 2 + 0.42), BULBS[k % 5], 0.8]); } shineAt(...put(0, 1.7, dep / 2 + 0.7), 5, "#ffa94d", 0.28); smoke.push(put(w * 0.28, h + 2.8, -0.6));
  };
  const walls = [["#c9694f", "#7c3b46"], ["#d9a35f", "#4b5f86"], ["#7fa48c", "#6b3f4e"], ["#b7809a", "#3f5277"], ["#cfc0a4", "#8a3f3a"]];
  [5, 13, 21, 28, 53, 84, 109, 148, 184].forEach((d, i) => { for (const s of [-1, 1]) house(sway(d) + s * (7.6 + (i % 2)), d + (s > 0 ? 1.5 : 0), -s * Math.PI / 2, ...walls[(i * 2 + (s > 0 ? 1 : 0)) % 5], i + (s > 0 ? 1 : 0)); });
  { const post = merge([tube(0.05, 0.08, 2.7, 0, 1.35, 0, "#20263c", 8), tube(0.16, 0.18, 0.16, 0, 0.08, 0, "#20263c", 10), box(0.4, 0.06, 0.4, 0, 2.7, 0, "#20263c"), paint(new THREE.ConeGeometry(0.34, 0.24, 4).rotateY(Math.PI / 4).translate(0, 3.2, 0), "#f1f6ff"), paint(new THREE.TorusGeometry(0.17, 0.06, 8, 14).translate(0, 2.2, 0.08), "#2a8a58")]), head = paint(new THREE.BoxGeometry(0.3, 0.36, 0.3).translate(0, 2.92, 0), "#ffd58a"), at = []; for (let d = 2; d < 190; d += 7) if (indoors(d) < 0.01 && !SHOPS.some((s) => d > s.from - 2 && d < s.to + 2)) at.push([sway(d) + (Math.round(d / 7) % 2 ? 2.9 : -2.9), d]);
    const m = new THREE.Matrix4(), a = new THREE.InstancedMesh(post, stuff, at.length), b = new THREE.InstancedMesh(head, shine, at.length); a.frustumCulled = b.frustumCulled = false; at.forEach(([x, d], i) => { a.setMatrixAt(i, m.makeTranslation(x, 0, -d)); b.setMatrixAt(i, m); shineAt(x, 2.9, -d, 3.4, "#ffb65c", 0.55); }); scene.add(a, b); }
  for (const d of [8, 16, 25, 52, 57, 81, 86, 107]) string([sway(d) - 4.6, 4.3, -d], [sway(d) + 4.6, 4.3, -d], 0.9, 18);

  // The gate
  mesh([box(0.7, 4.4, 0.7, -3.2, 2.2, 0, "#7a3b34"), box(0.7, 4.4, 0.7, 3.2, 2.2, 0, "#7a3b34"), box(8, 0.5, 0.8, 0, 4.5, 0, "#5b2b28"), box(8.3, 0.22, 1, 0, 4.86, 0, "#f7fbff"), ball(0.42, -3.2, 5.2, 0, "#f7fbff"), ball(0.42, 3.2, 5.2, 0, "#f7fbff")], stuff, sway(11), -11); picture(sign("Hugo Studio", "#8f2430", "#ffe9b8", 1024, 230), 5, 1.12, sway(11), 3.72, -10.6, 0); string([sway(11) - 3.6, 4.2, -10.5], [sway(11) + 3.6, 4.2, -10.5], -1.5, 22);

  // Three shops the lane walks straight through
  const page = (kind, [deep, paper, neon]) => canvas(512, 640, (g, w, h) => {
    g.fillStyle = paper; g.beginPath(); g.roundRect(0, 0, w, h, 26); g.fill(); g.fillStyle = deep; g.beginPath(); g.roundRect(0, 0, w, 54, [26, 26, 0, 0]); g.fill(); ["#ff6b5e", "#ffc94d", "#5fd08a"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 30, 27, 8, 0, 7); g.fill(); });
    const bar = (x, y, bw, bh, c, r = 8) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, bw, bh, r); g.fill(); }, grey = "rgb(30 30 60/.2)";
    if (kind === 0) { const f = g.createLinearGradient(0, 80, w, 300); f.addColorStop(0, neon); f.addColorStop(1, deep); bar(32, 84, w - 64, 210, f, 20); bar(62, 130, 230, 28, "#fff"); bar(62, 172, 160, 16, "rgb(255 255 255/.7)"); bar(62, 220, 120, 40, "#ffd27a", 20); for (let i = 0; i < 3; i += 1) bar(32 + i * 152, 326, 140, 130, i === 1 ? neon : grey, 16); bar(32, 488, w - 64, 112, deep, 20); bar(180, 528, 152, 34, "#ffd27a", 17); }
    if (kind === 1) { bar(32, 84, 200, 240, neon, 20); bar(256, 96, 190, 26, deep); for (let i = 0; i < 6; i += 1) bar(256, 142 + i * 28, 210 - (i % 3) * 34, 12, grey); for (let i = 0; i < 4; i += 1) bar(32 + (i % 2) * 230, 350 + Math.floor(i / 2) * 130, 216, 114, i % 3 ? grey : deep, 16); }
    if (kind === 2) { bar(32, 84, 260, 26, deep); for (let i = 0; i < 28; i += 1) { const on = [4, 9, 17, 22].includes(i); bar(32 + (i % 7) * 65, 134 + Math.floor(i / 7) * 62, 54, 50, on ? neon : grey, 12); if (on) { g.strokeStyle = "#fff"; g.lineWidth = 6; const x = 48 + (i % 7) * 65, y = 160 + Math.floor(i / 7) * 62; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y + 9); g.lineTo(x + 24, y - 8); g.stroke(); } } for (let i = 0; i < 3; i += 1) { bar(32, 404 + i * 66, w - 64, 52, grey, 14); bar(48, 418 + i * 66, 180, 14, deep); bar(w - 130, 416 + i * 66, 80, 28, "#5fc08a", 14); } }
  });
  const spin = [], doors = SHOPS.flatMap((s) => [[s.from, 1], [s.to, 0]]);
  SHOPS.forEach((shop, i) => {
    const colors = LOOK[shop.id], [wall, cream, neon] = colors, z1 = -shop.from, z2 = -shop.to, mid = (z1 + z2) / 2, long = z1 - z2, a = [], lit = [];
    const face = (z, out) => { a.push(slab([[-5.4, 0], [5.4, 0], [5.4, 4.9], [0, 8.2], [-5.4, 4.9]], [[0, 0, 3.3, 3.5, 1], [-3.5, 1.1, 1.9, 1.9, 0.5], [3.5, 1.1, 1.9, 1.9, 0.5], [0, 5.4, 1.2, 1.2, 0.6]], 0.4, z + (out > 0 ? 0 : 0.4), wall)); for (const s of [-1, 1]) { lit.push(box(1.9, 1.9, 0.06, s * 3.5, 2.05, z - 0.2, "#ffcb73")); a.push(box(0.08, 1.9, 0.14, s * 3.5, 2.05, z - 0.2, cream), box(1.9, 0.08, 0.14, s * 3.5, 2.05, z - 0.2, cream), box(2.3, 0.22, 0.6, s * 3.5, 1, z + out * 0.2, "#f7fbff"), box(0.22, 3.4, 0.6, s * 1.78, 1.7, z - 0.2, cream)); } lit.push(box(1.2, 1.2, 0.06, 0, 6, z - 0.2, "#ffcb73")); };
    face(z1, 1); face(z2, -1); roof(a, 11.6, 3.5, long + 1.4, 4.85, mid, i === 1 ? "#3c3f7d" : i ? "#7c2f35" : "#24505e");
    a.push(box(0.3, 5, long, -5.25, 2.5, mid, cream), box(0.3, 5, long, 5.25, 2.5, mid, cream), box(10.6, 0.1, long, 0, -0.02, mid, "#9a6240"), box(10.5, 0.12, long, 0, 5, mid, "#6e4530")); for (let k = 0; k < 9; k += 1) a.push(box(0.03, 0.02, long, -4.4 + k * 1.1, 0.04, mid, "#7d4c30")); for (let k = 1; k < 5; k += 1) a.push(box(10.5, 0.28, 0.28, 0, 4.8, z1 - (k * long) / 5, "#5b3626"));
    a.push(box(2.6, 0.03, long - 0.6, 0, 0.05, mid, wall), box(2.2, 0.035, long - 0.8, 0, 0.055, mid, i === 1 ? "#7a68d8" : i ? "#d86a55" : "#2ba3a8"));
    // Shelves with parcels on one side, a counter on the other
    for (const y of [1.1, 2.1, 3.1]) { a.push(box(0.7, 0.08, long - 5, -4.75, y, mid, "#6e4530")); for (let k = 0; k < 9; k += 1) { const s = 0.28 + rnd() * 0.3; a.push(box(s, s, s, -4.7, y + 0.04 + s / 2, z1 - 3 - k * ((long - 6) / 8), ["#c8323f", "#2a8a58", "#f2b632", "#f5efe2", neon][Math.floor(rnd() * 5)])); } }
    a.push(box(1, 1.05, 4.6, 3.9, 0.52, z1 - 5.6, "#7d4c30"), box(1.2, 0.1, 4.8, 3.9, 1.1, z1 - 5.6, cream), tube(0.12, 0.2, 0.3, 3.9, 1.3, z1 - 3.9, "#ffd27a"), ball(0.17, 3.9, 1.5, z1 - 3.9, "#ffd27a"));
    mesh(a); mesh(lit, shine); picture(sign(shops[i].name, wall, "#fff3d2"), 4.4, 1.1, 0, 4.45, z1 + 0.12, 0); shineAt(0, 2.2, z1 + 0.8, 9, "#ffa94d", 0.4); lit.length = 0;
    string([-5.4, 4.9, z1 + 0.5], [0, 8.4, z1 + 0.5], 0, 14); string([5.4, 4.9, z1 + 0.5], [0, 8.4, z1 + 0.5], 0, 14); for (const s of [-1, 1]) string([s * 5, 4.5, z1 - 0.6], [s * 5, 4.5, z2 + 0.6], 0.25, 26);
    // What the shop makes, floating and lit
    const n = i === 1 ? 4 : 1, big = i === 1 ? 1.6 : 2.7; for (let k = 0; k < n; k += 1) { const x = i === 1 ? (k % 2 ? 1 : -1) * (2.7 + (k > 1 ? 0.3 : 0)) : phone ? -2.2 : -2.6, z = i === 1 ? z1 - 9 - Math.floor(k / 2) * 2.2 : z1 - 11.6, p = picture(page(i, colors), big, big * 1.25, x, 2.45, z, (x < 0 ? 1 : -1) * 0.35); p.material.side = THREE.DoubleSide; spin.push([p, 2.45, k * 1.3, p.rotation.y]); targets.push({ o: p, kind: "page", tone: neon }); shineAt(x, 2.4, z - 0.4, big * 2.6, neon, 0.42); }
    // The owner's bell
    const bell = mesh([paint(new THREE.LatheGeometry([[0.02, 0.42], [0.12, 0.4], [0.17, 0.2], [0.28, 0], [0.24, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 18), "#f0b93a"), ball(0.07, 0, 0, 0, "#8a5a1c")], stuff, 2.05, z1 + 0.55); bell.position.y = 3.1; targets.push({ o: bell, kind: "bell", swing: 0 });
  });

  // The market of free services
  const stallAt = (i) => { const d = 112 + i * 4.6, s = i % 2 ? 1 : -1; return { d, s, x: sway(d) + s * 3.7, turn: -s * 1.15 }; };
  stalls.forEach((stall, i) => {
    const { d, x, turn } = stallAt(i), a = [], c = stall.color; for (const px of [-1.35, 1.35]) for (const pz of [-0.6, 0.7]) a.push(box(0.11, 2.6, 0.11, px, 1.3, pz, "#6e4530")); a.push(box(3, 0.95, 0.9, 0, 0.48, 0.55, "#8a5a3a"), box(3.2, 0.1, 1.1, 0, 1, 0.55, "#f3e6cd"), box(2.9, 2.2, 0.08, 0, 1.4, -0.62, "#5b3626"));
    for (let k = 0; k < 8; k += 1) { a.push(box(0.41, 0.07, 1.95, -1.435 + k * 0.41, 2.78, 0.25, k % 2 ? "#fff6e4" : c)); a.push(paint(new THREE.CylinderGeometry(0.205, 0.205, 0.06, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).translate(-1.435 + k * 0.41, 2.72, 1.23), k % 2 ? "#fff6e4" : c)); } a.push(box(3.35, 0.13, 1.8, 0, 2.88, 0.15, "#f7fbff"));
    const g = seeded(i + 5); for (let k = 0; k < 7; k += 1) { const s = 0.16 + g() * 0.16; a.push(k % 2 ? ball(s, -1.2 + k * 0.4, 1.05 + s, 0.5 + g() * 0.2, [c, "#c8323f", "#f2b632", "#2a8a58"][k % 4]) : box(s * 1.6, s * 1.6, s * 1.6, -1.2 + k * 0.4, 1.05 + s * 0.8, 0.5, ["#f5efe2", c, "#f2b632"][k % 3])); }
    const m = mesh(a, stuff, x, -d, turn), t = new THREE.Vector3(0, 1.85, -0.55).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn); const p = picture(sign(stall.name, c, "#ffffff", 720, 240), 2.6, 0.87, x + t.x, 1.95, -d + t.z, turn); targets.push({ o: m, kind: "stall", id: stall.id }, { o: p, kind: "stall", id: stall.id }); shineAt(x + t.x * 0.2, 2, -d + t.z * 0.2, 5, "#ffb65c", 0.35);
    for (let k = 0; k <= 8; k += 1) { const e = new THREE.Vector3(-1.6 + k * 0.4, 2.62, 1.28).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn); bulbs.push([x + e.x, e.y, -d + e.z, BULBS[k % 5], 0.7]); }
  });
  for (let d = 110; d < 138; d += 4.6) string([sway(d) - 4.4, 4.5, -d], [sway(d) + 4.4, 4.5, -d - 2], 0.8, 20);

  // The open-air gallery of finished projects
  const loader = new THREE.TextureLoader();
  works.forEach((work, i) => {
    const d = 153 + i * 5, s = i % 2 ? 1 : -1, x = sway(d) + s * 3.5, turn = -s * 0.75, a = [box(3.5, 2.3, 0.14, 0, 2.05, -0.1, "#c99a3d"), box(3.7, 0.14, 0.4, 0, 3.26, -0.05, "#f7fbff"), box(0.12, 2.2, 0.12, -1.3, 1, -0.25, "#6e4530"), box(0.12, 2.2, 0.12, 1.3, 1, -0.25, "#6e4530"), ball(0.6, -1.3, 0, -0.1, "#ffffff", 0.4), ball(0.55, 1.3, 0, -0.1, "#ffffff", 0.4)]; mesh(a, stuff, x, -d, turn);
    const p = picture(null, 3.24, 2.04, x, 2.05, -d, turn); p.material.color.set("#2a2f52"); loader.load(work.src, (map) => { map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const r = map.image.width / map.image.height, want = 3.24 / 2.04; if (r > want) { map.repeat.x = want / r; map.offset.x = (1 - map.repeat.x) / 2; } else { map.repeat.y = r / want; map.offset.y = 1 - map.repeat.y; } p.material.map = map; p.material.color.set("#f4f0ea"); p.material.needsUpdate = true; }); targets.push({ o: p, kind: "work", id: work.id }); shineAt(x, 2.3, -d - 0.5, 6, "#ffc978", 0.35);
  });

  // The square: a tall tree, 2027 written in bulbs, gifts all around
  { const z = -208, a = [tube(0.5, 0.7, 2, 0, 1, 0, "#5b3a2a")]; for (let i = 0; i < 7; i += 1) { const r = 4.6 - i * 0.62, y = 1.4 + i * 1.45; a.push(paint(new THREE.ConeGeometry(r, 2.7, 18).translate(0, y + 1.35, 0), i % 2 ? "#1f6b4c" : "#185740")); for (let k = 0; k < 14 - i; k += 1) { const q = (k / (14 - i)) * Math.PI * 2 + i, c = BULBS[(k + i) % 5]; a.push(ball(0.17, Math.cos(q) * r * 0.93, y + 0.12, Math.sin(q) * r * 0.93, c)); bulbs.push([Math.cos(q + 0.2) * r * 0.8, y + 0.55, z + Math.sin(q + 0.2) * r * 0.8, c, 1.5]); } } mesh(a, stuff, 0, z);
    const top = new THREE.Mesh(star(0.95, 0.3), new THREE.MeshBasicMaterial({ color: "#ffe08a" })); top.position.set(0, 12.9, z); scene.add(top); spin.push([top, 12.9, 0, 0, 1]); shineAt(0, 12.9, z, 10, "#ffcf66", 0.8);
    const cols = 62, rows = 17, c = document.createElement("canvas"); c.width = cols; c.height = rows; const g = c.getContext("2d", { willReadFrequently: true }); g.font = `800 21px ${DISPLAY}`; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText("2027", cols / 2, 16); const k = phone ? 0.105 : 0.115, ox = phone ? 0 : -2.4, top2 = phone ? 9.3 : 5.4, wide = cols * k + 0.3, tall = 17 * k + 0.5; const px = g.getImageData(0, 0, cols, rows).data; for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1) if (px[(y * cols + x) * 4 + 3] > 120) bulbs.push([(x - cols / 2) * k + ox, top2 - y * k, z + 5.5, y < 9 ? "#ffb52e" : "#ff6a3d", phone ? 0.62 : 0.7]);
    mesh([box(0.16, top2 + 0.5, 0.16, -wide / 2, (top2 + 0.5) / 2, 0, "#5b2b28"), box(0.16, top2 + 0.5, 0.16, wide / 2, (top2 + 0.5) / 2, 0, "#5b2b28"), box(wide, tall, 0.1, 0, top2 + 0.35 - tall / 2, 0, "#2a1230"), box(wide + 0.3, 0.16, 0.4, 0, top2 + 0.46, 0, "#f7fbff")], stuff, ox, z + 5.3); for (let i = 0; i < 6; i += 1) { const m = mesh(gift(0.7 + rnd() * 0.5, 0.6 + rnd() * 0.5, ["#c8323f", "#2a8a58", "#3f63c9"][i % 3], "#ffd27a"), stuff, (i - 2.5) * 1.5 + (i > 2 ? 1 : -1), z + 6.5 + (i % 2)); targets.push({ o: m, kind: "box" }); }
  }
  // Snowmen to knock hats off, and gifts to pick up on the way
  const man = snowman(), hat = topHat(); [[17, 1], [55, -1], [82, 1], [145, -1], [188, 1], [190, -1]].forEach(([d, s]) => { const x = sway(d) + s * 3.4, m = mesh(man, stuff, x, -d, -s * 0.5), h = mesh(hat, stuff, x, -d, 0.2); h.position.y = 1.9; targets.push({ o: m, kind: "man", hat: h, vy: 0, turn: m.rotation.y }); });
  const wraps = ["#c8323f", "#2a8a58", "#3f63c9", "#8a4bc0", "#e07a2c"], gifts = [15, 27, 56, 83, 108, 146, 187].map((d, i) => { const x = sway(d) + (i % 2 ? 1.1 : -1.1), m = mesh(gift(0.42, 0.4, wraps[i % 5], "#ffe08a"), stuff, x, -d), g = shineAt(x, 0.6, -d, 1.9, "#ffd27a", 0.6); return { d, x, m, g, got: false }; });
  const lights = buildBulbs(bulbs); scene.add(lights.mesh);

  // The visitor
  const hero = buildHero(!phone); scene.add(hero.group); const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: halo, color: "#10142e", transparent: true, opacity: 0.55, depthWrite: false })); scene.add(blob);
  const steps = Array.from({ length: 46 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: halo, color: "#59649c", transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; }); let foot = 0;
  const balls = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#8fa0d0", emissiveIntensity: 0.4 })); m.visible = false; scene.add(m); return { m, t: 1 }; }); let ballAt = 0;

  const sound = buildSound(), s = { d: -2, aim: 0, x: 0, side: 0, v: 0, t: 0, jump: 0, open: false, party: 0, shell: 0, face: Math.PI, look: new THREE.Vector2(), eye: new THREE.Vector3(0, 4, 9), focus: new THREE.Vector3(0, 1, 0), shake: 0, shift: 0 };
  const cool = new THREE.Color("#47508c"), warm = new THREE.Color("#7a4a2c"), square = new THREE.Color("#5b3f78"), ray = new THREE.Raycaster(), point = new THREE.Vector2(), v3 = new THREE.Vector3(); let raf = 0, last = 0, slow = 0, dead = false, W = 1, H = 1;
  const firework = () => { const x = (Math.random() - 0.5) * 30, y = 13 + Math.random() * 9, z = Math.min(-222, -s.d - 24) - Math.random() * 10, c = ["#ffd27a", "#ff5a6a", "#7be0a0", "#7ab8ff", "#d88bff"][Math.floor(Math.random() * 5)]; sparks.emit(x, y, z, phone ? 60 : 110, 9, c, { fall: 3, life: 2, size: 0.62, drag: 0.965 }); sparks.emit(x, y, z, 1, 0, "#fff7e0", { fall: 0, life: 0.35, size: 10, dim: 0.7 }); sound.boom(); };
  const hit = (target, at) => {
    sparks.emit(at.x, at.y, at.z, 26, 2.4, "#f2f7ff", { fall: 6, life: 0.7, size: 0.1, solid: 0.9 }); sound.thud(); if (!target) return;
    if (target.kind === "man") { target.vy = 4.4; target.o.scale.y = 0.86; sound.pop(); } if (target.kind === "bell") { target.swing = 1; sound.bell(); sparks.emit(at.x, at.y, at.z, 24, 2, "#ffd27a", { life: 1, size: 0.12 }); }
    if (target.kind === "box") { target.o.scale.setScalar(0.7); sound.bell(1.5); sparks.emit(at.x, at.y + 0.3, at.z, 60, 3.4, BULBS[Math.floor(Math.random() * 5)], { life: 1.4, size: 0.14, up: 3 }); firework(); } if (target.kind === "page") { sparks.emit(at.x, at.y, at.z, 40, 2.6, target.tone, { life: 1.2, size: 0.13 }); sound.bell(1.25); }
    if (target.kind === "stall" || target.kind === "work") { sound.bell(1.1); onPick(target.kind, target.id); }
  };
  const find = (x, y) => { point.set(x, y); ray.setFromCamera(point, camera); const near = ray.intersectObjects(targets.map((t) => t.o), false).find((h) => h.distance < 26); return near && { at: near.point, target: targets.find((t) => t.o === near.object) }; };
  const step = (dt) => {
    s.t += dt; const t = s.t, gap = s.aim - s.d;
    // Far away? A flurry carries the visitor there instead of a very long run.
    if (Math.abs(gap) > 30 && !s.jump) s.jump = 0.0001; let flurry = 0; if (s.jump) { const before = s.jump; s.jump += dt * 1.5; if (before < 0.5 && s.jump >= 0.5) { s.d = s.aim - Math.sign(gap) * 2.5; s.cut = true; } flurry = Math.sin(Math.min(1, s.jump) * Math.PI) ** 0.6; if (s.jump >= 1) s.jump = 0; }
    const old = s.d; if (!s.jump) s.d += clamp(gap * (1 - Math.exp(-dt * 5)), -dt * 17, dt * 17); if (!s.jump && Math.abs(s.aim - s.d) < 0.002) s.d = s.aim; const v = s.cut ? 0 : (s.d - old) / dt; s.v += (v - s.v) * Math.min(1, dt * 10);
    const inside = indoors(s.d), wide = inside > 0.3 ? 1.1 : 1.5, right = s.open && !phone ? 0.45 : wide; s.x += s.side * dt * 2.6; s.x += (clamp(s.x, -wide, right) - s.x) * Math.min(1, dt * 14); const x = sway(s.d) + s.x; hero.group.position.x = x; hero.group.position.z = -s.d;
    s.face = s.open && Math.abs(s.v) < 0.15 && Math.abs(s.side) < 0.1 ? 0.55 : Math.PI; const fall = hero.height; const beat = hero.step(dt, t, s.v, s.side * 2.6 + (sway(s.d + 0.1) - sway(s.d)) * 10 * s.v, s.face); if (fall > 0 && hero.height === 0) { sparks.emit(x, 0.08, -s.d, 18, 1.8, "#eef4ff", { fall: 4, life: 0.6, size: 0.09, solid: 0.8 }); sound.step(1.6); }
    blob.position.set(x, 0.07, -s.d); blob.material.opacity = 0.55 / (1 + hero.height * 2);
    if (beat) { sound.step(inside > 0.5 ? 0.5 : 1); if (inside < 0.4) { const m = steps[foot % 46], q = foot % 2 ? 0.12 : -0.12; m.position.set(x + q, 0.066, -s.d); m.rotation.y = hero.group.rotation.y; m.material.opacity = 0.75; sparks.emit(x + q, 0.06, -s.d, 4, 0.7, "#eef4ff", { fall: 3, life: 0.4, size: 0.06, solid: 0.7, up: 0.5 }); foot += 1; } } steps.forEach((m) => { m.material.opacity *= 1 - dt * 0.14; });
    if (inside < 0.4 && Math.sin(t * 1.9) > 0.985 && Math.random() < 0.5) sparks.emit(x + Math.sin(hero.group.rotation.y) * 0.32, 1.2 + hero.height, -s.d + Math.cos(hero.group.rotation.y) * 0.32, 2, 0.15, "#dfe8ff", { fall: -0.3, life: 1.1, size: 0.16, solid: 0.35, dim: 0.35 });
    gifts.forEach((g, i) => { if (g.got) return; g.m.position.y = 0.18 + Math.sin(t * 2 + i) * 0.09; g.m.rotation.y = t * 0.9 + i; if (Math.abs(g.d - s.d) < 0.75 && Math.abs(g.x - x) < 1.9 && !s.jump) { g.got = true; g.m.visible = g.g.visible = false; hero.cheer(); sound.bell(1 + i * 0.12); sparks.emit(g.x, 0.6, -g.d, 60, 3, "#ffd27a", { life: 1.2, size: 0.13, up: 2 }); const n = gifts.filter((q) => q.got).length; if (n === gifts.length) s.party = 9; onGift(n, gifts.length); } });
    balls.forEach((b) => { if (b.t >= 1) return; b.t = Math.min(1, b.t + dt / b.time); b.m.position.lerpVectors(b.from, b.to, b.t); b.m.position.y += Math.sin(b.t * Math.PI) * b.high; if (b.t === 1) { b.m.visible = false; hit(b.target, b.to); } });
    targets.forEach((q) => { if (q.kind === "man") { q.o.scale.y += (1 - q.o.scale.y) * Math.min(1, dt * 8); if (q.vy || q.hat.position.y > 1.9) { q.vy -= 9 * dt; q.hat.position.y += q.vy * dt; q.hat.rotation.z = (q.hat.position.y - 1.9) * 2.2; if (q.hat.position.y <= 1.9) { q.hat.position.y = 1.9; q.hat.rotation.z = 0; q.vy = 0; } } } else if (q.kind === "bell") { q.swing *= Math.exp(-dt * 1.2); q.o.rotation.z = Math.sin(t * 9) * q.swing * 0.7; } else if (q.kind === "box") q.o.scale.lerp(v3.set(1, 1, 1), Math.min(1, dt * 5)); });
    spin.forEach(([o, y, p, r, full]) => { o.position.y = y + Math.sin(t * 1.1 + p) * 0.09; o.rotation.y = full ? t * 0.8 : r + Math.sin(t * 0.7 + p) * 0.12; });
    if (Math.random() < dt * 5) { const q = smoke[Math.floor(Math.random() * smoke.length)]; if (Math.abs(-q[2] - s.d) < 45) sparks.emit(...q, 1, 0.2, "#aab3d6", { fall: -0.5, life: 3.4, size: 0.9, solid: 0.5, dim: 0.3 }); }
    s.party = Math.max(0, s.party - dt); s.shell -= dt; if ((s.d > 184 || s.party) && s.shell < 0) { s.shell = 0.35 + Math.random() * 0.9; firework(); }
    // Camera: a friend walking a few steps behind
    const ahead = 4 + Math.abs(s.v) * 0.05, back = phone ? 5.7 : 5.1, inside2 = indoors(s.d - back + 1), end = clamp((s.d - 184) / 10, 0, 1); s.shift += ((s.open ? 1 : s.gate ? -0.75 : 0) - s.shift) * Math.min(1, dt * 3);
    const eye = v3.set(sway(s.d - back) * 0.85 + x * 0.15 + s.look.x * (0.5 - inside2 * 0.1) + s.x * 0.3, 2.35 - inside2 * 0.15 + end * 0.3 - s.look.y * 0.3 + hero.height * 0.12, -s.d + back + end * 1.6); if (s.cut) { s.eye.copy(eye); s.focus.set(x, 1.4, -s.d - ahead); s.cut = false; } s.eye.lerp(eye, Math.min(1, dt * 7)); camera.position.copy(s.eye); s.focus.lerp(v3.set(sway(s.d + ahead) * 0.8 + x * 0.2 + s.look.x * 0.9, 1.45 + end * 1.9 + s.look.y * 0.5, -s.d - ahead), Math.min(1, dt * 6)); camera.lookAt(s.focus); camera.rotateZ(clamp(-s.side * 0.012, -0.02, 0.02));
    camera.setViewOffset(W, H, phone ? 0 : s.shift * W * 0.135, phone ? s.shift * H * 0.2 : 0, W, H);
    const eyeD = -s.eye.z; let door = 0; for (const [d, warmth] of doors) { const k = Math.max(0, 1 - Math.abs(eyeD - d) / 1.7); if (k > door) { door = k; veil.u.warm.value = warmth; } } if (flurry > door) veil.u.warm.value = 0; const k = Math.max(door * 0.92, flurry); veil.mesh.visible = k > 0.01; veil.u.k.value = k; veil.u.time.value = t;
    const ins = indoors(eyeD); snow.u.amount.value = 1 - ins; snow.mesh.visible = ins < 0.95; snow.u.eye.value.copy(s.eye); snow.u.time.value = t; snow.u.wind.value += (clamp(s.v * 0.12, -1, 1) - snow.u.wind.value) * dt; lights.u.time.value = t; lights.u.party.value = Math.min(1, s.party); sky.u.time.value = t; sky.u.aurora.value = 0.35 + clamp((s.d - 105) / 40, 0, 1) * 0.5; sky.u.gold.value = clamp((s.d - 175) / 20, 0, 1); sky.mesh.position.copy(s.eye); disc.position.set(s.eye.x - 40, 42, s.eye.z - 100); disc.lookAt(s.eye); orb.position.copy(disc.position);
    scene.fog.color.copy(cool).lerp(square, sky.u.gold.value).lerp(warm, ins * 0.8); sky.u.low.value.copy(scene.fog.color); hemi.intensity = 1.7 - ins * 0.2; hemi.color.set("#a9bcff").lerp(warm.clone().set("#ffe0b8"), ins); moon.intensity = 1.5 - ins * 1.2; lamp.position.set(x + 0.8, 3.1, -s.d + 0.9); lamp.intensity = 12 + ins * 18; moon.position.set(x - 9, 17, -s.d + 9); moon.target.position.set(x, 0, -s.d - 3); sparks.step(dt);
  };
  const frame = (now) => {
    raf = 0; if (dead) return; raf = requestAnimationFrame(frame); const real = (now - last) / 1000 || 0.016; last = now; let dt = Math.min(0.1, real); while (dt > 0.0005) { const part = Math.min(dt, 1 / 30); step(part); dt -= part; }
    renderer.render(scene, camera);
    // Struggling machine: draw fewer pixels before dropping more frames.
    if (real < 0.2) { slow = slow * 0.96 + (real > 0.036 ? 0.04 : 0); if (slow > 0.6 && ratio > 0.8) { ratio *= 0.82; slow = 0; size(); } }
  };
  const size = () => { W = el.clientWidth || 1; H = el.clientHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); for (const u of [snow.u, lights.u, sparks.u]) u.dpr.value = ratio * Math.max(0.62, H / 900); veil.u.ratio.value = W / H; };
  const start = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } }, stop = () => { cancelAnimationFrame(raf); raf = 0; }, seen = () => (document.hidden ? stop() : start());
  size(); s.cut = true; step(1 / 60); renderer.compile(scene, camera); renderer.render(scene, camera); document.addEventListener("visibilitychange", seen); start(); requestAnimationFrame(onReady);
  return {
    size, state: s, hero,
    go(d) { s.aim = clamp(d, 0, END); }, place(d) { s.d = s.aim = clamp(d, 0, END); s.cut = true; }, open(on, gate) { s.open = on; s.gate = gate; }, side(k) { s.side = k; }, look(x, y) { s.look.set(x, y); }, wear: hero.wear, sound: (on) => sound.set(on),
    jump() { if (hero.jump()) sound.pop(); },
    hover: (x, y) => { const f = find(x, y); return f ? f.target.kind : ""; },
    throwAt(x, y) { const f = find(x, y), to = f ? f.at.clone() : ray.ray.at(11, new THREE.Vector3()); if (!f && to.y < 0.05) { const k = -camera.position.y / ray.ray.direction.y; to.copy(ray.ray.at(Math.min(11, k), new THREE.Vector3())); } const b = balls[ballAt++ % 6]; hero.toss(); b.from = new THREE.Vector3(hero.group.position.x + 0.3, 1.4 + hero.height, hero.group.position.z); b.to = to; b.target = f?.target; b.t = 0; b.time = 0.25 + b.from.distanceTo(to) * 0.045; b.high = 0.3 + b.from.distanceTo(to) * 0.05; b.m.visible = true; b.m.position.copy(b.from); sound.toss(); },
    free() { dead = true; stop(); sound.set(false); sound.free(); document.removeEventListener("visibilitychange", seen); scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); renderer.dispose(); },
  };
}
