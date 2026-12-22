// Things that obey weight: snowballs in flight, and shiny baubles that roll when somebody walks into them.
import * as THREE from "three";
import { BULBS } from "./build";
import { collide, EDGE } from "./world";

export const G = 9.8;
/** The speed a ball needs to leave `from` and be at `to` after `time` seconds. */
export const launch = (from, to, time) => new THREE.Vector3((to.x - from.x) / time, (to.y - from.y) / time + (G * time) / 2, (to.z - from.z) / time);

/** Big glass baubles lying about. They roll, bounce, knock into each other and slow down in the snow. */
export function buildBaubles(solids, onKnock) {
  const list = [[1.7, 24], [-2.4, 21.6], [2.6, 19], [-1.6, 16.4], [3.1, 14.2], [-3.4, 13.4], [11.3, 9], [-11.6, 8.4], [12, -6], [-12.4, -7], [4.2, -13], [-5, -13.6], [19, 12], [-20, 3]].map(([x, z], i) => ({ x, z, r: 0.24 + (i % 3) * 0.07, y: 0, vx: 0, vy: 0, vz: 0, turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, 0)), quiet: 0 }));
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 16), new THREE.MeshPhongMaterial({ color: "#ffffff", shininess: 90, specular: "#8a8a8a" }), list.length), cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 10).translate(0, 1.04, 0), new THREE.MeshLambertMaterial({ color: "#f2c14e" }), list.length), o = new THREE.Object3D(), c = new THREE.Color(), axis = new THREE.Vector3(), q = new THREE.Quaternion(); mesh.frustumCulled = cap.frustumCulled = false; mesh.castShadow = true; list.forEach((b, i) => mesh.setColorAt(i, c.set(BULBS[i % BULBS.length])));
  const kick = (b, nx, nz, speed) => { const along = b.vx * nx + b.vz * nz; if (along >= speed) return; b.vx += nx * (speed - along); b.vz += nz * (speed - along); if (speed > 1) { b.vy = Math.max(b.vy, Math.min(2.6, speed * 0.45)); if (b.quiet <= 0) { b.quiet = 0.25; onKnock(b, Math.min(1, speed / 5)); } } };
  return {
    mesh, cap, list, kick,
    /** bodies: { x, z, vx, vz, r } — people who may run into them. */
    step(dt, bodies) {
      list.forEach((b, i) => {
        b.quiet -= dt; for (const p of bodies) { const dx = b.x - p.x, dz = b.z - p.z, far = Math.hypot(dx, dz) || 0.01, gap = p.r + b.r - far; if (gap > 0 && b.y < 1.2) { b.x += (dx / far) * gap; b.z += (dz / far) * gap; kick(b, dx / far, dz / far, Math.max(0.6, ((p.vx * dx + p.vz * dz) / far) * 1.35)); } }
        for (let j = i + 1; j < list.length; j += 1) { const e = list[j], dx = e.x - b.x, dz = e.z - b.z, far = Math.hypot(dx, dz) || 0.01, gap = b.r + e.r - far; if (gap > 0) { const nx = dx / far, nz = dz / far, hit = (b.vx - e.vx) * nx + (b.vz - e.vz) * nz; b.x -= nx * gap * 0.5; b.z -= nz * gap * 0.5; e.x += nx * gap * 0.5; e.z += nz * gap * 0.5; if (hit > 0) { b.vx -= nx * hit * 0.9; b.vz -= nz * hit * 0.9; e.vx += nx * hit * 0.9; e.vz += nz * hit * 0.9; if (hit > 0.8 && b.quiet <= 0) { b.quiet = 0.25; onKnock(b, Math.min(1, hit / 5)); } } } }
        b.vy -= G * dt; b.y += b.vy * dt; if (b.y < 0) { b.y = 0; b.vy = b.vy < -1 ? -b.vy * 0.45 : 0; } const drag = Math.exp(-dt * (b.y ? 0.1 : 1.1)); b.vx *= drag; b.vz *= drag;
        const mx = b.vx * dt, mz = b.vz * dt, far = Math.hypot(mx, mz); b.x += mx; b.z += mz; const [cx, cz] = collide(solids, b.x, b.z, b.r, EDGE - 1), px = cx - b.x, pz = cz - b.z, push = Math.hypot(px, pz); if (push > 0.0005) { const nx = px / push, nz = pz / push, into = b.vx * nx + b.vz * nz; b.x = cx; b.z = cz; if (into < 0) { b.vx -= nx * into * 1.6; b.vz -= nz * into * 1.6; } }
        if (far > 0.0002) b.turn.premultiply(q.setFromAxisAngle(axis.set(mz / far, 0, -mx / far), far / b.r)); o.position.set(b.x, b.y + b.r + 0.02, b.z); o.quaternion.copy(b.turn); o.scale.setScalar(b.r); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); cap.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true;
    },
  };
}
