// The effects: sky with aurora, falling snow, twinkling bulbs, sparks and fireworks, and the veil of snow at every door.
import * as THREE from "three";

/** What every material and light in the village shares: day or night, how far the lights have climbed the tree, and rings of light running over the snow. */
const LIT = "uniform float tree, year, day; float lit(float w){ return w < 0. ? 1. : w < 1.5 ? smoothstep(w, w + .05, tree) : year; }";
export function buildAir() {
  const u = { day: { value: 1 }, time: { value: 0 }, tree: { value: 0 }, year: { value: 0 }, ring: { value: [0, 1].map(() => new THREE.Vector4(0, 0, 0, 0)) }, ringTone: { value: [0, 1].map(() => new THREE.Vector3(1, 1, 1)) } }, c = new THREE.Color();
  return {
    u,
    ring(i, x, z, r, glow, tone) { u.ring.value[i].set(x, z, r, glow); if (tone) u.ringTone.value[i].set(...c.set(tone).toArray()); },
    /** Teaches a material about the rings, and fresh snow to glitter. */
    teach(material) {
      material.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { ring: u.ring, ringTone: u.ringTone, time: u.time });
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPlan;").replace("#include <project_vertex>", `#include <project_vertex>
          vec4 plan = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
          plan = instanceMatrix * plan;
          #endif
          vPlan = (modelMatrix * plan).xz;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vPlan; uniform vec4 ring[2]; uniform vec3 ringTone[2]; uniform float time;").replace("#include <fog_fragment>", `
          for (int i = 0; i < 2; i++) { float e = max(0., 1. - abs(distance(vPlan, ring[i].xy) - ring[i].z) / 2.2); gl_FragColor.rgb += ringTone[i] * e * e * ring[i].w * .7; }
          vec2 cell = vPlan * 7.; float seed = fract(sin(dot(floor(cell), vec2(127.1, 311.7))) * 43758.5453), snowy = smoothstep(.72, .9, min(vColor.r, min(vColor.g, vColor.b)));
          gl_FragColor.rgb += snowy * step(.95, seed) * smoothstep(.3, .05, length(fract(cell) - .5)) * pow(.5 + .5 * sin(time * .9 + seed * 900.), 8.) * smoothstep(15., 5., vFogDepth) * .5;
          #include <fog_fragment>`);
      };
      return material;
    },
  };
}

export function buildSky() {
  const u = { top: { value: new THREE.Color("#0b1a3c") }, low: { value: new THREE.Color("#5a5f9c") }, time: { value: 0 }, day: { value: 1 }, aurora: { value: 0.8 } };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 p; uniform vec3 top, low; uniform float time, day, aurora;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float y = max(p.y, 0.), night = 1. - day, x = atan(p.x, -p.z); vec3 c = mix(low, top, pow(smoothstep(0., .62, y), .7));
        if (night > .02) {
          vec2 s = vec2(x * 40., p.y * 46.), i = floor(s); float r = h(i), d = length(fract(s) - .5 - (vec2(h(i+3.), h(i+7.)) - .5) * .7);
          c += vec3(.9, .95, 1.) * step(.86, r) * smoothstep(.12, .0, d) * smoothstep(.08, .3, y) * (.75 + .25 * sin(time * .7 + r * 40.)) * night;
          float w = n(vec2(x * 2.2 + time * .04, time * .05)) * .22 + .24, band = smoothstep(w - .02, w + .05, y) * smoothstep(w + .5, w + .06, y), rays = .5 + .5 * n(vec2(x * 22. + time * .2, time * .12));
          c += (.55 + .45 * cos(6.283 * (x * .3 + y * .7 + time * .02 + vec3(.02, .36, .66)))) * band * rays * aurora * .62 * night;
        }
        if (day > .02) { vec2 q = p.xz / (y + .22) * 1.5 + time * .012; float f = n(q) * .55 + n(q * 2.3 + 4.) * .3 + n(q * 5.1) * .15; c = mix(c, vec3(1., .985, .97), smoothstep(.5, .78, f) * smoothstep(.02, .22, y) * .85 * day); }
        gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` }));
  mesh.renderOrder = -5; mesh.frustumCulled = false; return { mesh, u };
}

/** Snow that is always around the camera: positions wrap in a box, so a few flakes look endless. */
export function buildSnow(count) {
  const at = new Float32Array(count * 3), seed = new Float32Array(count), S = 26; for (let i = 0; i < count; i += 1) { at.set([Math.random() * S, Math.random() * S, Math.random() * S], i * 3); seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const u = { time: { value: 0 }, eye: { value: new THREE.Vector3() }, amount: { value: 1 }, wind: { value: 0 }, dpr: { value: 1 } };
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute float seed; uniform float time, wind, dpr; uniform vec3 eye; varying float a;
      void main(){ vec3 q = position; q.y -= time * (.9 + seed * 1.1); q.x += sin(time * .7 + seed * 30.) * .7 + wind * (.7 + seed * .6); q.z += cos(time * .5 + seed * 20.) * .5;
        q = mod(q - eye, 26.) - 13. + eye; vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; float d = -v.z; a = smoothstep(2., 4.5, d) * smoothstep(13., 8., d); gl_PointSize = dpr * (26. + seed * 34.) / max(d, .5); }`,
    fragmentShader: "varying float a; uniform float amount; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., 1., 1., smoothstep(.5, .1, d) * a * amount * .85); }" }));
  mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, u };
}

/** All fairy lights of the village in one draw call. list: [x, y, z, colour, size, when]; when: none = always, 0..1 = as the lights climb the tree, 2 = with the year. */
export function buildBulbs(list, air) {
  const g = new THREE.BufferGeometry(), c = new THREE.Color();
  g.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((b) => b.slice(0, 3)), 3)); g.setAttribute("tone", new THREE.Float32BufferAttribute(list.flatMap((b) => c.set(b[3]).toArray()), 3)); g.setAttribute("how", new THREE.Float32BufferAttribute(list.flatMap((b) => [b[4] || 1, b[5] ?? -1]), 2));
  const u = { dpr: { value: 1 }, party: { value: 0 }, ...air.u };
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u,
    vertexShader: `attribute vec3 tone; attribute vec2 how; uniform float time, dpr, party; ${LIT} varying vec4 c; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; float on = lit(how.y), k = .84 + .16 * sin(time * (1.1 + party * 4.) + position.x * 3. + position.y * 5. + position.z * 2.), far = smoothstep(80., 40., -v.z); c = vec4(tone * mix(.12, k * (1. + party * .4), on), on) * far; gl_PointSize = max(dpr * 3., dpr * how.x * 210. / max(-v.z, 1.)); }`,
    fragmentShader: `varying vec4 c; ${LIT} void main(){ float d = length(gl_PointCoord - .5) * 2., core = smoothstep(.42, .22, d), halo = pow(max(0., 1. - d), 2.4) * .65 * c.a * (1. - day * .7); gl_FragColor = vec4(c.rgb * (core + halo) + core * core * c.a * vec3(.42, .38, .3), core * .92);
      #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, u };
}

/** Every still pool of light in one draw call. list: { at, size, tone, strength, when, flat }; flat ones lie on the snow. */
export function buildHalos(list, air) {
  const g = new THREE.InstancedBufferGeometry(), c = new THREE.Color(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = list.length;
  const put = (name, n, of) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(of)), n)); put("at", 3, (q) => q.at); put("tone", 3, (q) => c.set(q.tone).toArray()); put("how", 4, (q) => [q.size, q.strength, q.when ?? -1, q.flat ? 1 : 0]);
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: air.u,
    vertexShader: `attribute vec3 at, tone; attribute vec4 how; ${LIT} varying vec2 q; varying vec3 c; void main(){ q = position.xy * 2.; vec4 v = viewMatrix * vec4(at + vec3(position.x, 0., position.y) * how.x * how.w, 1.); v.xy += position.xy * how.x * (1. - how.w); gl_Position = projectionMatrix * v;
      vec4 fore = projectionMatrix * vec4(v.xy, min(v.z + mix(1.6, .3, how.w), -.4), 1.); gl_Position.z = fore.z / fore.w * gl_Position.w; c = tone * how.y * lit(how.z) * mix(mix(.62, .34, how.w), mix(.16, .02, how.w), day) * smoothstep(90., 50., -v.z) * mix(smoothstep(.8, 3.2, -v.z), 1., how.w); }`,
    fragmentShader: `varying vec2 q; varying vec3 c; void main(){ float a = max(0., 1. - length(q)); gl_FragColor = vec4(c * (a * a * .75 + pow(a, 6.) * .5), 1.);
      #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 2; return mesh;
}

/** Marks that melt away: footprints and splashes of snow. One draw call for n of them. */
export function buildMarks(n, geometry, material, melt) {
  const mesh = new THREE.InstancedMesh(geometry, material, n), o = new THREE.Object3D(), list = Array.from({ length: n }, () => ({ k: 0 })); let next = 0; mesh.frustumCulled = false; mesh.renderOrder = 1;
  return { mesh, put(x, y, z, turn, size = 1) { list[next] = { x, y, z, turn, size, k: 1 }; next = (next + 1) % n; }, step(dt) { list.forEach((q, i) => { q.k = Math.max(0, q.k - dt * melt); o.position.set(q.x || 0, q.y || 0, q.z || 0); o.rotation.y = q.turn || 0; o.scale.setScalar((q.size || 0) * Math.min(1, q.k * 2.5)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }); mesh.instanceMatrix.needsUpdate = true; } };
}

/** One pool for every burst: gift dust, snowball splashes, breath, chimney smoke, fireworks. */
export function buildSparks(size) {
  const at = new Float32Array(size * 3), tone = new Float32Array(size * 4), big = new Float32Array(size), list = Array.from({ length: size }, () => ({ life: 0, v: [0, 0, 0] })), g = new THREE.BufferGeometry(), c = new THREE.Color(); let next = 0;
  g.setAttribute("position", new THREE.BufferAttribute(at, 3)); g.setAttribute("tone", new THREE.BufferAttribute(tone, 4)); g.setAttribute("big", new THREE.BufferAttribute(big, 1));
  const u = { dpr: { value: 1 } };
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "attribute vec4 tone; attribute float big; uniform float dpr; varying vec4 c; void main(){ c = tone; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = dpr * big * 620. / max(-v.z, .6); }",
    fragmentShader: `varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2., a = pow(max(0., 1. - d), 1.5); gl_FragColor = vec4(c.rgb * a, a * c.a);
      #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 7;
  return {
    mesh, u,
    /** solid 0 = light that adds up, 1 = snow or smoke that covers. */
    emit(x, y, z, n, speed, color, { fall = 4, life = 1, size: s = 0.1, drag = 0.98, solid = 0, up = 0, dim = 1, dirs } = {}) {
      c.set(color); for (let i = 0; i < n; i += 1) { const p = list[next], a = Math.random() * 6.283, w = Math.random() * 2 - 1, q = Math.sqrt(1 - w * w), f = speed * (0.5 + Math.random() * 0.5), k = next; p.life = p.full = life * (0.6 + Math.random() * 0.4); Object.assign(p, { fall, drag, s, dim, solid, r: c.r, g: c.g, b: c.b, v: dirs ? dirs[i % dirs.length].map((d) => d * speed * (0.94 + Math.random() * 0.12)) : [Math.cos(a) * q * f, w * f + up, Math.sin(a) * q * f] }); at.set([x, y, z], k * 3); next = (next + 1) % size; }
    },
    step(dt) {
      list.forEach((p, i) => { if (p.life <= 0) { big[i] = 0; return; } p.life -= dt; p.v[1] -= p.fall * dt; const k = p.drag ** (dt * 60); for (let j = 0; j < 3; j += 1) { p.v[j] *= k; at[i * 3 + j] += p.v[j] * dt; } const f = Math.max(0, p.life / p.full), b = Math.min(1, f * 1.8) * p.dim; big[i] = p.s * (p.solid ? 1.5 - f * 0.5 : Math.min(1, f * 1.6)); tone.set([p.r * b, p.g * b, p.b * b, p.solid * b], i * 4); });
      for (const k of ["position", "tone", "big"]) g.attributes[k].needsUpdate = true;
    },
  };
}

/** Covers the lens while it goes through a door: a turning flurry, white outside, golden on the way in. */
export function buildVeil() {
  const u = { k: { value: 0 }, time: { value: 0 }, warm: { value: 0 }, ratio: { value: 1 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `varying vec2 p; uniform float k, time, warm, ratio;
      float h(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 45758.5453); }
      float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 q = p * vec2(ratio, 1.); float r = length(q), a = atan(q.y, q.x) + r * 2.4 - time * 1.4; vec2 s = vec2(cos(a), sin(a)) * r;
        float f = n(s * 3. + time) * .55 + n(s * 7. - time) * .3 + n(s * 17.) * .15, edge = mix(1.9, -.35, k), m = smoothstep(edge, edge + .75, r + (f - .5) * .9);
        float fleck = step(.985, h(floor((s + time * .02) * 60.))) * m; vec3 c = mix(vec3(.86, .93, 1.), vec3(1., .8, .46), warm) * (.82 + f * .3) + fleck * .4; gl_FragColor = vec4(c, m * smoothstep(0., .12, k));
      #include <colorspace_fragment>
     
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 20; mesh.visible = false; return { mesh, u };
}
