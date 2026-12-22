// The neighbours who come running to see the tree light up. One draw call for all of them: arms and legs swing in the vertex shader.
import * as THREE from "three";
import { merge, paint } from "./models";
import { collide } from "./world";

const COATS = ["#d2303f", "#1f8a5f", "#3566d6", "#f0b32e", "#7a46bb", "#ff7f9e", "#1c8590", "#f5efe2", "#c2503a"], KNITS = ["#ffffff", "#ffd166", "#e2434f", "#38b6e0", "#4fd68a", "#ff9ad5"], SKINS = ["#f7d3b2", "#f4c9a4", "#eab58c", "#c98d63", "#8d5a3c"], HAIRS = ["#17131c", "#2b1d18", "#5a2f1d", "#c4642f", "#d9d5dd"];
/** A low toy person. slot: 1 coat, 2 knit, 3 skin, 4 hair, 0 as painted. limb: 1, 2 arms, 3, 4 legs. */
function person() {
  const tag = (g, slot = 0, limb = 0) => { const n = g.attributes.position.count; g.setAttribute("slot", new THREE.Float32BufferAttribute(new Float32Array(n).fill(slot), 1)); g.setAttribute("limb", new THREE.Float32BufferAttribute(new Float32Array(n).fill(limb), 1)); return g; };
  const lump = (r, x, y, z, c = "#ffffff", f = 1) => paint(new THREE.SphereGeometry(r, 9, 7).scale(1, f, 1).translate(x, y, z), c), ring = (r, t, y) => paint(new THREE.TorusGeometry(r, t, 5, 12).rotateX(Math.PI / 2).translate(0, y, 0), "#ffffff");
  const parts = [tag(paint(new THREE.CylinderGeometry(0.17, 0.37, 0.64, 11).translate(0, 0.7, 0), "#ffffff"), 1), tag(ring(0.18, 0.085, 1.02), 2), tag(ring(0.35, 0.06, 0.4)), tag(lump(0.34, 0, 1.32, 0, "#ffffff", 0.95), 3), tag(lump(0.345, 0, 1.345, -0.04), 4), tag(lump(0.05, 0, 1.27, 0.335, "#e29c78")),
    tag(paint(new THREE.SphereGeometry(0.405, 13, 6, 0, 6.2832, 0, 1.42).translate(0, 1.38, -0.025), "#ffffff"), 2), tag(ring(0.385, 0.07, 1.44).translate(0, 0, -0.025)), tag(lump(0.11, 0, 1.84, -0.02))];
  for (const s of [-1, 1]) { parts.push(tag(lump(0.045, s * 0.125, 1.33, 0.305, "#1b1626", 1.35)), tag(lump(0.055, s * 0.2, 1.23, 0.25, "#f0897c", 0.7)), tag(paint(new THREE.CylinderGeometry(0.085, 0.1, 0.36, 7).translate(s * 0.25, 0.74, 0), "#ffffff"), 1, s < 0 ? 1 : 2), tag(lump(0.11, s * 0.25, 0.5, 0), 2, s < 0 ? 1 : 2), tag(paint(new THREE.CylinderGeometry(0.1, 0.12, 0.36, 7).translate(s * 0.125, 0.24, 0), "#33415f"), 0, s < 0 ? 3 : 4), tag(paint(new THREE.SphereGeometry(0.125, 8, 6).scale(1, 0.65, 1.4).translate(s * 0.125, 0.08, 0.05), "#633a26"), 0, s < 0 ? 3 : 4)); }
  return merge(parts);
}

/** onThrow(from, to): one of them throws snow at another. keepOff: [x, z, radius] of people who already stand there. */
export function buildCrowd(n, solids, onThrow, keepOff) {
  const g = person(), pick = (list, i) => new THREE.Color(list[i % list.length]).toArray(), tone = (list, step) => new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => pick(list, i * step + (i >> 3))).flat()), 3), pose = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
  g.setAttribute("coatTone", tone(COATS, 1)); g.setAttribute("knitTone", tone(KNITS, 5)); g.setAttribute("skinTone", tone(SKINS, 2)); g.setAttribute("hairTone", tone(HAIRS, 3)); g.setAttribute("pose", pose);
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float slot, limb; attribute vec3 coatTone, knitTone, skinTone, hairTone; attribute vec2 pose;")
    .replace("#include <color_vertex>", "#include <color_vertex>\nif (slot > .5) vColor.rgb = slot < 1.5 ? coatTone : slot < 2.5 ? knitTone : slot < 3.5 ? skinTone : hairTone;")
    .replace("#include <begin_vertex>", `#include <begin_vertex>
      if (limb > .5) { float side = mod(limb, 2.) > .5 ? -1. : 1., leg = step(2.5, limb), a = pose.x * side * (1. - leg * 2.) * (1. - pose.y * (1. - leg)), r = side * (.24 + pose.y * 2.25) * (1. - leg); vec3 o = leg > .5 ? vec3(side * .125, .43, 0.) : vec3(side * .25, .92, 0.); vec3 q = transformed - o;
        q.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.yz; q.xy = mat2(cos(r), sin(r), -sin(r), cos(r)) * q.xy; transformed = q + o; }`); };
  const mesh = new THREE.InstancedMesh(g, material, n), o = new THREE.Object3D(); mesh.frustumCulled = false;
  // Seats round the tree, an open aisle at the front, nobody inside the sleigh
  const seats = []; for (let r = 7.3; r < 10.6; r += 1.05) for (let a = 0.42 + r * 0.05; a < 6.283 - 0.42 - r * 0.05; a += 1.08 / r) { const w = r + Math.sin(a * 7) * 0.2, x = Math.sin(a) * w, z = Math.cos(a) * w, [cx, cz] = collide(solids, x, z, 0.45); if (Math.hypot(cx - x, cz - z) < 0.02 && !keepOff.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2])) seats.push([x, z, Math.abs(Math.atan2(x, z))]); }
  seats.sort((a, b) => a[2] - b[2]); // the front fills first, where the visitor comes from
  const list = Array.from({ length: n }, (_, i) => { const seat = seats[i % seats.length], a = Math.atan2(seat[0], seat[1]) + Math.sin(i * 5) * 0.3, r = 15 + (i * 7) % 6, [x, z] = collide(solids, Math.sin(a) * r, Math.cos(a) * r, 0.4); return { seat, x, z, hx: x, hz: z, size: i % 4 === 3 ? 0.72 : 0.9 + (i % 5) * 0.035, face: i, v: 0, walk: i, up: 0, vy: 0, arms: 0, late: (i % 9) * 0.22, wait: i % 5, seed: i * 1.7 }; });
  let here = false, play = false;
  // After the lights: they spread over the square in small groups. Four chase each other in a ring, two throw snow, the rest go for a walk.
  const camps = [[-13.6, 13.4], [9.4, 17.4], [16, 9], [-17.6, 7.6], [-12.5, -13.5], [12.5, -11.5], [5.5, 20.6], [-5.6, 20.4]].map(([x, z]) => collide(solids, x, z, 2.4));
  return {
    mesh, list,
    gather(at) { here = true; play = false; list.forEach((p, i) => { p.late = (i % 9) * 0.22; }); if (at) list.forEach((p) => { [p.x, p.z] = p.seat; }); },
    scatter() { here = false; play = true; list.forEach((p, i) => { const camp = camps[Math.floor(i / 6) % camps.length], k = i % 6; p.job = k < 3 ? "chase" : k < 5 ? "snow" : "walk"; p.late = Math.random() * 3; p.k = k; p.camp = camp; p.pal = list[k === 3 ? i + 1 : i - 1]; p.wait = 2 + Math.random() * 3; }); },
    /** Someone hit by a snowball jumps. */
    bump(p) { p.vy = 2.6; p.up = 0.01; p.arms = 1; },
    /** clear: [who or where, radius] nobody may stand in. cheer 0..1: how loud the crowd is. */
    step(dt, t, clear, cheer) {
      list.forEach((p, i) => {
        let tx = p.hx, tz = p.hz, pace = 1.1; if (here) { if (p.late > 0) p.late -= dt; else { [tx, tz] = p.seat; pace = 4.6 + (i % 4) * 0.4; } }
        else if (play && p.late > 0) { p.late -= dt; tx = p.x; tz = p.z; } else if (play && p.job === "chase") { const a = t * 1.25 + p.k * 1.5 + i; tx = p.camp[0] + Math.sin(a) * 2.1; tz = p.camp[1] + Math.cos(a) * 2.1; pace = 4.2; }
        else if (play && p.job === "snow") { const side = p.k === 3 ? 1 : -1; tx = p.camp[0] + side * 3.1; tz = p.camp[1] - side * 1.2; pace = 2.6; p.wait -= dt; if (p.wait < 0 && p.pal) { p.wait = 2.4 + Math.random() * 2.6; if (Math.hypot(tx - p.x, tz - p.z) < 1) { p.arms = 1; onThrow(p, p.pal); } } }
        else { p.wait -= dt; if (p.wait < 0) { p.wait = 3 + (i % 5); p.hx = p.x + Math.sin(t + i) * 2; p.hz = p.z + Math.cos(t * 1.3 + i) * (play ? 5 : 2); } }
        const dx = tx - p.x, dz = tz - p.z, far = Math.hypot(dx, dz), want = far > 0.18 ? Math.min(pace, far * 3.5) : 0; p.v += (want - p.v) * Math.min(1, dt * 7); if (far > 0.01) { p.x += (dx / far) * p.v * dt; p.z += (dz / far) * p.v * dt; } if (p.v > 0.6) [p.x, p.z] = collide(solids, p.x, p.z, 0.3);
        // They keep out of the picture
        for (const [q, r] of clear) { const ex = p.x - q.x, ez = p.z - q.z, e = Math.hypot(ex, ez) || 0.01; if (e < r) { p.x += (ex / e) * (r - e) * Math.min(1, dt * 14); p.z += (ez / e) * (r - e) * Math.min(1, dt * 14); } }
        const look = p.v > 0.5 ? Math.atan2(dx, dz) : here ? Math.atan2(-p.x, -p.z) + Math.sin(t * 0.6 + p.seed) * 0.25 : play && p.job === "snow" && p.pal ? Math.atan2(p.pal.x - p.x, p.pal.z - p.z) : p.face; p.face += Math.atan2(Math.sin(look - p.face), Math.cos(look - p.face)) * Math.min(1, dt * 8);
        if (p.up > 0 || p.vy > 0) { p.vy -= 11 * dt; p.up = Math.max(0, p.up + p.vy * dt); if (!p.up) p.vy = 0; } else if (cheer > 0.3 && Math.random() < dt * cheer * 1.6) { p.vy = 2.4 + Math.random(); p.up = 0.01; }
        const loud = cheer > 0.15 && (i % 3 || cheer > 0.6) ? 0.85 + Math.sin(t * 9 + p.seed) * 0.15 : 0; p.arms += (loud - p.arms) * Math.min(1, dt * 6); p.walk += dt * (3 + p.v * 2.6) * Math.min(1, p.v * 2); pose.setXY(i, Math.sin(p.walk) * Math.min(1, p.v / 2.4) * 0.9, p.arms);
        o.position.set(p.x, p.up + Math.abs(Math.cos(p.walk)) * 0.06 * Math.min(1, p.v), p.z); o.rotation.set(0, p.face, Math.sin(t * 1.7 + p.seed) * 0.035); o.scale.setScalar(p.size); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = pose.needsUpdate = true;
    },
  };
}
