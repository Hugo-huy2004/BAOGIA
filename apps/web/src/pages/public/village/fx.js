// The effects: sky with aurora, falling snow, twinkling bulbs, sparks and fireworks, and the veil of snow at every door.
import * as THREE from "three";

/** Colour comes back to the village in rings. Up to nine circles { x, z, radius, glow of the edge }; outside them everything is moonlit grey. */
export function buildColour(n = 9) {
  const u = { zone: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, 0)) }, zoneTone: { value: Array.from({ length: n }, () => new THREE.Vector3(1, 1, 1)) } };
  const code = `uniform vec4 zone[${n}]; uniform vec3 zoneTone[${n}]; float keepAt(vec2 p, inout vec3 edge){ float k = 0.; for (int i = 0; i < ${n}; i++) { vec4 z = zone[i]; if (z.z <= 0.) continue; float d = distance(p, z.xy); k = max(k, smoothstep(z.z, z.z - min(5., z.z), d)); float e = max(0., 1. - abs(d - z.z) / 1.9); edge += zoneTone[i] * e * e * z.w; } return k; }`;
  return {
    u, code,
    set(i, x, z, r, glow, tone) { u.zone.value[i].set(x, z, r, glow); if (tone) { const v = parseInt(tone.slice(1), 16); u.zoneTone.value[i].set((v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255); } },
    /** The same sum on this side, for lamps and other things that are switched rather than shaded. */
    at(x, z) { let k = 0; for (const q of u.zone.value) if (q.z > 0) { const d = Math.hypot(x - q.x, z - q.y), soft = Math.min(5, q.z), t = Math.min(1, Math.max(0, (q.z - d) / soft)); k = Math.max(k, t * t * (3 - 2 * t)); } return k; },
    /** Teaches a material about the rings. dim: how bright it stays without colour. */
    teach(material, dim = 1) {
      material.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPlan;").replace("#include <project_vertex>", `#include <project_vertex>
          vec4 plan = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
          plan = instanceMatrix * plan;
          #endif
          vPlan = (modelMatrix * plan).xz;`);
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vPlan; ${code}`).replace("#include <fog_fragment>", `
          vec3 edge = vec3(0.); float keep = keepAt(vPlan, edge); float grey = dot(gl_FragColor.rgb, vec3(.3, .59, .11));
          gl_FragColor.rgb = mix(vec3(.66, .78, 1.12) * grey * ${dim.toFixed(2)}, gl_FragColor.rgb, keep) + edge * .75;
          #include <fog_fragment>`);
      };
      material.customProgramCacheKey = () => `village${dim}`; return material;
    },
  };
}

export function buildSky() {
  const u = { top: { value: new THREE.Color("#0b1a3c") }, low: { value: new THREE.Color("#5a5f9c") }, time: { value: 0 }, aurora: { value: 0.5 }, gold: { value: 0 }, hue: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(160, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 p; uniform vec3 top, low; uniform float time, aurora, gold, hue;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float y = max(p.y, 0.); vec3 c = mix(low, top, pow(smoothstep(0., .62, y), .7));
        vec2 s = vec2(atan(p.x, -p.z) * 40., p.y * 46.), i = floor(s); float r = h(i), d = length(fract(s) - .5 - (vec2(h(i+3.), h(i+7.)) - .5) * .7);
        c += vec3(.9, .95, 1.) * step(.86, r) * smoothstep(.1, .0, d) * smoothstep(.08, .3, y) * (.55 + .45 * sin(time * (1. + r * 2.) + r * 40.));
        float x = atan(p.x, -p.z), w = n(vec2(x * 2.2 + time * .04, time * .05)) * .22 + .3, band = smoothstep(w - .02, w + .05, y) * smoothstep(w + .42, w + .06, y);
        float rays = .45 + .55 * n(vec2(x * 26. + time * .25, time * .16)); vec3 a = mix(vec3(.16, .95, .62), vec3(.55, .3, .95), smoothstep(w, w + .35, y));
        a = mix(a, .55 + .45 * cos(6.283 * (x * .32 + time * .03 + vec3(0., .33, .67))), hue); c += a * band * rays * aurora * .5; c += vec3(1., .55, .2) * gold * pow(1. - min(1., y * 1.7), 3.) * .5;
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
      void main(){ vec3 q = position; q.y -= time * (.9 + seed * 1.1); q.x += sin(time * .7 + seed * 30.) * .7 + wind * (.5 + seed); q.z += cos(time * .5 + seed * 20.) * .5;
        q = mod(q - eye, 26.) - 13. + eye; vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; float d = -v.z; a = smoothstep(.4, 1.6, d) * smoothstep(13., 8., d); gl_PointSize = dpr * (26. + seed * 34.) / max(d, .5); }`,
    fragmentShader: "varying float a; uniform float amount; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., 1., 1., smoothstep(.5, .1, d) * a * amount * .85); }" }));
  mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, u };
}

/** All fairy lights of the village in one draw call. list: [x, y, z, colour, size]. */
export function buildBulbs(list, colour) {
  const g = new THREE.BufferGeometry(), c = new THREE.Color();
  g.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((b) => b.slice(0, 3)), 3)); g.setAttribute("tone", new THREE.Float32BufferAttribute(list.flatMap((b) => c.set(b[3]).toArray()), 3)); g.setAttribute("big", new THREE.Float32BufferAttribute(list.map((b) => b[4] || 1), 1));
  const u = { time: { value: 0 }, dpr: { value: 1 }, party: { value: 0 }, ...colour.u };
  const mesh = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: `attribute vec3 tone; attribute float big; uniform float time, dpr, party; varying vec3 c; ${colour.code} void main(){ vec3 edge = vec3(0.); float on = keepAt(position.xz, edge); vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; float k = .72 + .28 * sin(time * (1.6 + party * 7.) + position.x * 3. + position.y * 5. + position.z * 2.); c = (tone * k * (1. + party * .6) * mix(.04, 1., on) + edge * .5) * smoothstep(80., 34., -v.z); gl_PointSize = dpr * big * (150. + 60. * on) / max(-v.z, 1.); }`,
    fragmentShader: `varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float core = smoothstep(.34, .16, d), halo = pow(max(0., 1. - d), 2.6) * .6; gl_FragColor = vec4(c * (core + halo) + core * .35, 1.);
      #include <colorspace_fragment>
      }` }));
  mesh.frustumCulled = false; return { mesh, u };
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
    emit(x, y, z, n, speed, color, { fall = 4, life = 1, size: s = 0.1, drag = 0.98, solid = 0, up = 0, dim = 1 } = {}) {
      c.set(color); for (let i = 0; i < n; i += 1) { const p = list[next], a = Math.random() * 6.283, w = Math.random() * 2 - 1, q = Math.sqrt(1 - w * w), f = speed * (0.5 + Math.random() * 0.5), k = next; p.life = p.full = life * (0.6 + Math.random() * 0.4); Object.assign(p, { fall, drag, s, dim, solid, r: c.r, g: c.g, b: c.b, v: [Math.cos(a) * q * f, w * f + up, Math.sin(a) * q * f] }); at.set([x, y, z], k * 3); next = (next + 1) % size; }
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

/** Soft clouds of smoke: they cover what nobody has found yet, then curl away. */
export function cloud() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  for (let i = 0; i < 15; i += 1) { const a = i * 2.4, q = i ? 12 + (i % 4) * 8 : 0, x = 64 + Math.cos(a) * q, y = 64 + Math.sin(a) * q, r = 18 + (i % 3) * 7, f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, "rgb(255 255 255/.42)"); f.addColorStop(0.5, "rgb(255 255 255/.16)"); f.addColorStop(1, "rgb(255 255 255/0)"); g.fillStyle = f; g.fillRect(0, 0, 128, 128); }
  return c;
}
