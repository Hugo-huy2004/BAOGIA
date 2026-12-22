// Santa's sleigh: four reindeer with jointed legs pull it along one long curve over the village, a ribbon of northern light behind.
import * as THREE from "three";
import { ball, box, merge, paint } from "./models";

const HOME = { x: 7.2, z: 1.4, turn: -0.3 }, ROWS = [2.7, 4.7], TOP = 11.5, TRAIL = 84, UP = new THREE.Vector3(0, 1, 0);
const ahead = (d, y) => [HOME.x + Math.sin(HOME.turn) * d, y, HOME.z + Math.cos(HOME.turn) * d];
// Along the snow, up over the gate, round the roofs, low past the visitor, once round the tree and back to where it stood
const PATH = [ahead(0, 0), ahead(3, 0), ahead(5.6, 0.1), ahead(9, 1.7), [2.2, 5.4, 16], [-3, 7.6, 23], [-13, 9.4, 24.5], [-25, 10, 14], [-29, 11, -2], [-21, 12, -20], [-5, 12.5, -31], [13, 12, -28], [28, 11, -13], [29, 9.4, 6], [19, 7.4, 18], [6, 6.4, 21], [-8, 6.8, 17], [-14, 8, 6], [-12, 9.6, -7], [-1, 10.4, -14], [7.4, 8.8, -14.5], [10.4, 6, -10.4], ahead(-7, 3.2), ahead(-3, 0.7), ahead(0, 0)];
const wire = (points, r, color, n = 40) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), n, r, 7), color);

function coach() {
  const red = "#c9283a", gold = "#f4c653", shape = new THREE.Shape(), a = [];
  shape.moveTo(-0.85, 0.5); shape.quadraticCurveTo(-1.35, 0.95, -1.3, 1.85); shape.quadraticCurveTo(-0.95, 1.8, -0.85, 1.35); shape.quadraticCurveTo(-0.75, 1, -0.3, 0.98); shape.lineTo(0.35, 0.98); shape.quadraticCurveTo(0.85, 1, 1, 1.5); shape.quadraticCurveTo(1.3, 1.45, 1.2, 1.1); shape.quadraticCurveTo(1.1, 0.6, 0.7, 0.5); shape.closePath();
  a.push(paint(new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 14 }).rotateY(-Math.PI / 2).translate(0.6, 0, 0), red));
  for (const s of [-0.66, 0.66]) {
    a.push(wire([[s, 1.87, -1.32], [s, 1.42, -0.92], [s, 1.02, -0.4], [s, 1.02, 0.35], [s, 1.52, 1.02], [s, 1.4, 1.24]], 0.045, gold), wire([[s, 0.62, -0.95], [s, 0.56, 0], [s, 0.68, 0.95]], 0.025, gold, 16), ball(0.13, s, 0.82, 0.1, gold, 1));
    a.push(wire([[s, 0.3, -1.5], [s, 0.09, -1.2], [s, 0.08, 0], [s, 0.1, 1.1], [s, 0.38, 1.62], [s, 0.78, 1.6], [s, 0.86, 1.36], [s, 0.7, 1.26]], 0.05, gold, 56)); for (const z of [-0.7, 0.6]) a.push(box(0.05, 0.44, 0.05, s, 0.3, z, gold));
  }
  a.push(ball(0.56, 0, 1.55, -1.12, "#8f5c39", 1.05), ball(0.24, 0, 2.13, -1.12, "#8f5c39", 0.6), wire([[-0.22, 2.03, -1.12], [0, 2.03, -0.9], [0.22, 2.03, -1.12]], 0.035, gold, 12), box(0.34, 0.34, 0.34, 0.38, 2.02, -0.95, "#2a8a58"), box(0.36, 0.07, 0.36, 0.38, 2.04, -0.95, gold), box(0.28, 0.3, 0.28, -0.4, 1.98, -0.98, "#3f63c9"), box(0.07, 0.32, 0.3, -0.4, 1.98, -0.98, "#ffffff"));
  return merge(a);
}
/** One reindeer without its legs, nose towards +z, hoofs would touch y = 0. */
export function deer() {
  const fur = "#a06f47", pale = "#ead9bf", horn = "#f0d9ae", a = [];
  a.push(paint(new THREE.CapsuleGeometry(0.235, 0.62, 8, 16).rotateX(Math.PI / 2).scale(0.92, 1.05, 1).translate(0, 1.02, 0), fur), ball(0.27, 0, 1.06, 0.34, fur, 1.05), ball(0.2, 0, 0.93, 0.1, pale, 0.7), ball(0.21, 0, 1.12, 0.5, pale, 1.1), ball(0.1, 0, 1.16, -0.58, pale, 1.2));
  a.push(paint(new THREE.CylinderGeometry(0.115, 0.19, 0.62, 12).rotateX(0.55).translate(0, 1.4, 0.58), fur), paint(new THREE.SphereGeometry(0.165, 14, 11).scale(0.95, 0.95, 1.15).translate(0, 1.75, 0.78), fur), paint(new THREE.CylinderGeometry(0.075, 0.12, 0.26, 12).rotateX(Math.PI / 2 + 0.15).translate(0, 1.69, 0.98), "#c39a72"), ball(0.055, 0, 1.71, 1.12, "#241712"));
  a.push(paint(new THREE.TorusGeometry(0.2, 0.045, 7, 18).rotateX(1.15).translate(0, 1.27, 0.5), "#d2303f"), ball(0.06, 0, 1.1, 0.72, "#f4c653"), box(0.5, 0.06, 0.34, 0, 1.27, 0.02, "#d2303f"), box(0.52, 0.03, 0.06, 0, 1.3, 0.17, "#f4c653"), box(0.52, 0.03, 0.06, 0, 1.3, -0.13, "#f4c653"));
  for (const e of [-1, 1]) {
    a.push(ball(0.03, e * 0.125, 1.79, 0.89, "#17131c", 1.3), paint(new THREE.SphereGeometry(0.09, 8, 6).scale(1.5, 0.45, 0.7).rotateZ(e * 0.35).translate(e * 0.23, 1.83, 0.7), fur));
    a.push(wire([[e * 0.07, 1.88, 0.74], [e * 0.2, 2.1, 0.6], [e * 0.34, 2.32, 0.6], [e * 0.3, 2.55, 0.74]], 0.024, horn, 12), wire([[e * 0.17, 2.05, 0.62], [e * 0.2, 2.18, 0.82], [e * 0.17, 2.3, 0.92]], 0.018, horn, 7), wire([[e * 0.31, 2.27, 0.6], [e * 0.47, 2.4, 0.56], [e * 0.5, 2.54, 0.6]], 0.018, horn, 7));
  }
  return merge(a);
}
export const thigh = () => merge([paint(new THREE.CapsuleGeometry(0.068, 0.34, 5, 9).translate(0, -0.2, 0), "#a06f47")]);
export const shank = () => merge([paint(new THREE.CylinderGeometry(0.045, 0.036, 0.42, 8).translate(0, -0.2, 0), "#ead9bf"), paint(new THREE.CylinderGeometry(0.05, 0.062, 0.09, 8).translate(0, -0.415, 0), "#3a2a22")]);

/** Three woven strands of light that hang in the air where the sleigh has been. */
function ribbon() {
  const g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(TRAIL * 6), 3), how = new Float32Array(TRAIL * 4), index = []; for (let i = 0; i < TRAIL; i += 1) { how.set([i / (TRAIL - 1), -1, i / (TRAIL - 1), 1], i * 4); if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
  g.setAttribute("position", at); g.setAttribute("how", new THREE.BufferAttribute(how, 2)); g.setIndex(index); const u = { time: { value: 0 }, k: { value: 0 } }, list = [], side = new THREE.Vector3(), eyeTo = new THREE.Vector3();
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: "attribute vec2 how; varying vec2 q; void main(){ q = how; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 q; uniform float time, k;
      float strand(float at, float w){ float d = (q.y - at) / w; return exp(-d * d); }
      void main(){ float a = q.x * 11. - time * 2.4, open = .18 + q.x * .6;
        vec3 c = vec3(1., .82, .42) * strand(sin(a) * open, .07 + q.x * .1) + vec3(.35, 1., .72) * strand(sin(a + 2.1) * open, .06 + q.x * .12) + vec3(.62, .55, 1.) * strand(sin(a + 4.2) * open, .06 + q.x * .12);
        c += mix(vec3(1., .8, .5), vec3(.3, .75, .9), q.x) * pow(max(0., 1. - abs(q.y)), 2.) * .28; vec2 s = vec2(q.x * 90. - time * 1.5, q.y * 7.), i = floor(s); float r = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453); c += vec3(1., .95, .8) * step(.93, r) * smoothstep(.4, .05, length(fract(s) - .5)) * (.5 + .5 * sin(time * 9. + r * 90.)) * 1.6;
        gl_FragColor = vec4(c * pow(1. - q.x, 1.4) * smoothstep(1., .8, abs(q.y)) * smoothstep(0., .03, q.x) * k * .62, 1.);
      #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false;
  return { mesh, u, clear() { list.length = 0; },
    add(p, eye) {
      if (list.length < 2 || list[1].distanceTo(p) > 0.4) { list.unshift(p.clone()); if (list.length > TRAIL) list.pop(); } else list[0].copy(p);
      for (let i = 0; i < TRAIL; i += 1) { const j = Math.min(i, list.length - 1), m = list[j], n = list[Math.min(j + 1, list.length - 1)], o = list[Math.max(j - 1, 0)], w = 0.25 + (i / TRAIL) * 1.35; side.subVectors(o, n).cross(eyeTo.subVectors(eye, m)); if (side.lengthSq() < 1e-6) side.set(0, 1, 0); side.normalize().multiplyScalar(w); at.setXYZ(i * 2, m.x - side.x, m.y - side.y, m.z - side.z); at.setXYZ(i * 2 + 1, m.x + side.x, m.y + side.y, m.z + side.z); }
      at.needsUpdate = true;
    } };
}

export function buildSleigh(scene, { stuff, shine, sprite, shadow }) {
  const curve = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)), false, "centripetal"); curve.arcLengthDivisions = 500; const long = curve.getLength(), home = new THREE.Vector3(Math.sin(HOME.turn), 0, Math.cos(HOME.turn));
  const point = (d, to) => (d >= long ? curve.getPointAt(1, to).addScaledVector(home, d - long) : d <= 0 ? curve.getPointAt(0, to).addScaledVector(home, d) : curve.getPointAt(d / long, to));
  const group = new THREE.Group(), car = new THREE.Mesh(coach(), stuff), herd = new THREE.InstancedMesh(deer(), stuff, 4), upper = new THREE.InstancedMesh(thigh(), stuff, 16), lower = new THREE.InstancedMesh(shank(), stuff, 16), reins = new THREE.InstancedMesh(paint(new THREE.CylinderGeometry(0.014, 0.014, 1, 5).translate(0, 0.5, 0), "#ffd98a"), shine, 4), trail = ribbon();
  group.add(car, herd, upper, lower, reins, trail.mesh); for (const m of [herd, upper, lower, reins]) m.frustumCulled = false; for (const m of [car, herd, upper, lower]) m.castShadow = shadow; scene.add(group);
  const nose = sprite("#ff4a3d", 0.9), aura = sprite("#ffd27a", 0), lamp = sprite("#ffcf7a", 0.7); nose.scale.setScalar(0.8); lamp.scale.setScalar(1.3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), yaw = (d) => { point(d + 0.8, a); point(d - 0.8, b); return Math.atan2(a.x - b.x, a.z - b.z); }, o = new THREE.Object3D(), hip = new THREE.Object3D(), knee = new THREE.Object3D(); o.add(hip); hip.add(knee);
  /** Puts something d metres along the curve, nose first and leaning into the bend. */
  const pose = (it, d) => { const y = yaw(d), turn = Math.atan2(Math.sin(yaw(d + 3) - y), Math.cos(yaw(d + 3) - y)); point(d + 0.8, a); point(d - 0.8, b); point(d, it.position); it.up.copy(UP); c.subVectors(a, b).add(it.position); it.lookAt(c); it.rotateZ(-Math.max(-0.6, Math.min(0.6, turn * 1.1))); };
  const collars = [0, 1, 2, 3].map(() => new THREE.Vector3()), hoofs = [0, 1, 2, 3].map(() => new THREE.Vector3()), fronts = [new THREE.Vector3(), new THREE.Vector3()], q = new THREE.Quaternion(); let beat = 0, walk = 0;
  const lay = (d, v, t) => {
    const air = Math.min(1, v / 5); pose(car, d); car.position.y += Math.sin(t * 2.1) * 0.12 * air; car.rotateX(Math.sin(t * 1.7) * 0.04 * air); car.updateMatrixWorld();
    for (let i = 0; i < 4; i += 1) {
      const row = i >> 1, s = i % 2 ? 1 : -1, w = walk + i * 0.9, spring = Math.sin(w); pose(o, d + ROWS[row]); o.translateX(s * (0.52 + air * 0.12)); o.translateY(spring * 0.13 * air); o.rotateX(-Math.cos(w) * 0.13 * air + (air ? 0 : Math.sin(t * 0.9 + i) * 0.012)); o.scale.setScalar(row ? 0.96 : 1);
      for (let l = 0; l < 4; l += 1) { const fore = l < 2, side = l % 2 ? 1 : -1, p = w + (fore ? 0 : 2.5) + side * 0.28; hip.position.set(side * 0.13, 0.86, fore ? 0.36 : -0.38); hip.rotation.x = -Math.sin(p) * 0.95 * air - (fore ? 0.2 : -0.15) * air; knee.position.set(0, -0.41, 0); knee.rotation.x = (0.15 + Math.max(0, Math.cos(p)) * 1.35) * air * (fore ? 1 : 0.8); o.updateMatrixWorld(true); upper.setMatrixAt(i * 4 + l, hip.matrixWorld); lower.setMatrixAt(i * 4 + l, knee.matrixWorld); if (!l) hoofs[i].set(0, -0.44, 0).applyMatrix4(knee.matrixWorld); }
      herd.setMatrixAt(i, o.matrixWorld); collars[i].set(0, 1.28, 0.1).applyMatrix4(o.matrixWorld); if (i === 3) nose.position.set(0, 1.71, 1.16).applyMatrix4(o.matrixWorld);
    }
    fronts[0].set(-0.5, 1.4, 1.2).applyMatrix4(car.matrixWorld); fronts[1].set(0.5, 1.4, 1.2).applyMatrix4(car.matrixWorld); o.scale.setScalar(1);
    for (let i = 0; i < 4; i += 1) { const from = i < 2 ? fronts[i] : collars[i - 2], to = collars[i]; c.subVectors(to, from); o.position.copy(from); o.quaternion.copy(q.setFromUnitVectors(UP, a.copy(c).normalize())); o.scale.set(1, c.length(), 1); o.updateMatrix(); reins.setMatrixAt(i, o.matrix); }
    o.scale.setScalar(1); for (const m of [herd, upper, lower, reins]) m.instanceMatrix.needsUpdate = true; lamp.position.set(0, 1.62, 1.3).applyMatrix4(car.matrixWorld); aura.position.copy(car.position).y += 0.4;
  };
  let d = 0, v = 0, on = 0, t0 = 0; lay(0, 0, 0);
  return {
    target: car, home: HOME, solids: [{ x: HOME.x, z: HOME.z, turn: HOME.turn, w: 0.85, d: 1.5 }, { x: ahead(3.7)[0], z: ahead(3.7)[2], turn: HOME.turn, w: 0.9, d: 1.9 }],
    go() { d = 0; v = 0; on = 0.001; trail.clear(); },
    /** Where Santa sits. */
    seat(man) { man.position.set(0, 0.62, -0.1).applyMatrix4(car.matrixWorld); man.quaternion.copy(car.quaternion); },
    /** Returns true once, when it is home again. emit: the spark pool. */
    step(dt, t, eye, emit, tones) {
      nose.material.opacity = 0.75 + Math.sin(t * 4) * 0.2; trail.u.time.value = t; trail.u.k.value += ((on ? Math.min(1, v / 5) : 0) - trail.u.k.value) * Math.min(1, dt * 1.6); trail.mesh.visible = trail.u.k.value > 0.02; aura.material.opacity = trail.u.k.value * 0.5; aura.scale.setScalar(7.5 + Math.sin(t * 3) * 0.4);
      if (!on) { if (t - t0 > 0.05) { t0 = t; lay(0, 0, t); } return false; }
      on += dt; if (on < 1.5) { const k = on * 7, r = 2.6 - on; for (const s of [0, 2.1, 4.2]) emit(HOME.x + Math.sin(k + s) * r, on * 1.3, HOME.z + Math.cos(k + s) * r, 1, 0.3, tones[Math.floor(k) % tones.length], { fall: -0.5, life: 1.3, size: 0.26 }); walk += dt * 5; lay(0, on * 0.6, t); return false; }
      const want = Math.min(TOP, 1.4 + d * 0.8, (long - d) * 0.75 + 0.35); v += (want - v) * Math.min(1, dt * 3); d = Math.min(long, d + v * dt); walk += dt * (5 + v * 0.75); lay(d, v, t);
      a.set(0, 0.55, -1.4).applyMatrix4(car.matrixWorld); trail.add(a, eye); emit(a.x, a.y, a.z, 2, 0.7, "#ffe2a0", { fall: 0.9, life: 1.9, size: 0.2 }); if (Math.random() < 0.6) emit(a.x, a.y, a.z, 1, 1.1, tones[Math.floor(t * 7) % tones.length], { fall: 1.3, life: 2.3, size: 0.27 });
      // Every bound strikes light from the air
      if (Math.floor(walk / 6.283) !== beat) { beat = Math.floor(walk / 6.283); hoofs.forEach((h) => emit(h.x, h.y, h.z, 6, 0.9, d < 6 || d > long - 4 ? "#eef4ff" : "#fff0c2", { fall: 0.8, life: 0.8, size: 0.16 })); }
      if (d >= long - 0.02) { on = 0; v = 0; walk = 0; lay(0, 0, t); emit(HOME.x, 0.2, HOME.z, 60, 3, "#eef4ff", { fall: 4, life: 0.9, size: 0.14, up: 1 }); return true; }
      return false;
    },
    far: () => d / long,
  };
}
