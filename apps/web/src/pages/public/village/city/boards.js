// One programme for every light board: a picture, a film, a picture, a film… The clock of the world decides what is on, so all boards (and all visitors) see the same thing at the same time.
// Whoever comes close hears the film. The two films are Hugo Studio's own.
import * as THREE from "three";

const PICTURE = 6, FILM = 15, W = 540, H = 960, FONT = '"Bricolage Grotesque", system-ui, sans-serif';
/** slides: { name, line, tone, deep, site }. Returns which item runs at a moment: a new random order every round, the same for everybody. */
export function programme(now, slides, films) {
  const list = Array.from({ length: slides * 1 }, (_, i) => [{ slide: i, long: PICTURE }, { film: i % films, long: FILM }]).flat(), round = list.reduce((n, x) => n + x.long, 0), n = Math.floor(now / round); let seed = (n * 7919 + 17) % 2147483647, left = now - n * round;
  const order = Array.from({ length: slides }, (_, i) => i), flip = Array.from({ length: slides }, (_, i) => i % films); for (const a of [order, flip]) for (let i = a.length - 1; i > 0; i -= 1) { seed = (seed * 16807) % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  for (let i = 0; i < slides; i += 1) { if (left < PICTURE) return { key: `s${n}:${i}`, slide: order[i], at: left }; left -= PICTURE; if (left < FILM) return { key: `f${n}:${i}`, film: flip[i], at: left }; left -= FILM; } return { key: "s", slide: 0, at: 0 };
}
export function poster(g, s, note) {
  const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, s.tone); f.addColorStop(1, s.deep); g.fillStyle = f; g.fillRect(0, 0, W, H); g.fillStyle = "rgb(255 255 255 / .12)"; for (const [x, y, r] of [[470, 160, 210], [60, 820, 260], [420, 700, 90]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = "#fff"; g.beginPath(); g.moveTo(270, 236); g.bezierCurveTo(330, 320, 340, 350, 340, 380); g.arc(270, 380, 70, 0, Math.PI); g.bezierCurveTo(200, 350, 210, 320, 270, 236); g.fill();
  g.textAlign = "center"; let size = 92; do { g.font = `800 ${size}px ${FONT}`; size -= 4; } while (g.measureText(s.name).width > W - 70); g.fillText(s.name, W / 2, 575);
  g.font = `600 36px "Nunito", ${FONT}`; const words = /\s/.test(s.line) ? s.line.split(" ").map((x) => `${x} `) : [...s.line], lines = [""]; for (const w of words) { if (g.measureText(lines.at(-1) + w).width > W - 80) lines.push(w); else lines[lines.length - 1] += w; } lines.slice(0, 5).forEach((l, i) => g.fillText(l.trim(), W / 2, 645 + i * 48));
  g.fillStyle = "rgb(255 255 255 / .94)"; g.beginPath(); g.roundRect(50, 842, W - 100, 62, 31); g.fill(); g.fillStyle = s.deep; size = 30; do { g.font = `800 ${size}px "Nunito", ${FONT}`; size -= 1; } while (g.measureText(s.site).width > W - 140); g.fillText(s.site, W / 2, 883); g.fillStyle = "rgb(255 255 255 / .85)"; g.font = `600 21px "Nunito", ${FONT}`; g.fillText(note, W / 2, 935);
}
export function buildBoards({ slides, films, note, duck }) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), still = new THREE.CanvasTexture(c), material = new THREE.MeshBasicMaterial({ map: still, toneMapped: false }); still.colorSpace = THREE.SRGBColorSpace; still.anisotropy = 4; poster(g, slides[0], note);
  let clips = null, now = null, loud = false, ear = 0, key = ""; const quiet = () => clips?.forEach((v) => v.el.pause());
  const load = () => { clips = films.map((src) => { const el = document.createElement("video"); Object.assign(el, { src, playsInline: true, preload: "auto", muted: true }); const map = new THREE.VideoTexture(el); map.colorSpace = THREE.SRGBColorSpace; return { el, map }; }); };
  return { material, sound(x) { loud = x; }, what: () => now,
    /** near: metres to the closest board. Films are fetched only once somebody comes this way. */
    step(dt, near) {
      if (near > 70) { if (key) { quiet(); key = ""; duck(0); } return; } if (!clips) load(); const next = programme(Date.now() / 1000, slides.length, films.length), clip = next.film !== undefined && clips[next.film];
      if (next.key !== key) { key = next.key; quiet(); if (!clip) { poster(g, slides[next.slide], note); still.needsUpdate = true; material.map = still; } else { try { clip.el.currentTime = next.at; } catch { /* not loaded yet: it starts at the beginning */ } clip.el.play().catch(() => {}); } }
      if (clip && material.map !== clip.map && clip.el.readyState > 2) material.map = clip.map; now = { film: next.film, slide: next.slide };
      const want = clip && loud ? Math.max(0, 1 - Math.max(0, near - 3) / 13) ** 1.6 : 0; ear += (want - ear) * Math.min(1, dt * 4); if (clip) { clip.el.muted = !loud || ear < 0.01; clip.el.volume = Math.min(1, ear); if (clip.el.paused && !clip.el.ended) clip.el.play().catch(() => {}); } duck(ear);
    },
    stop() { quiet(); key = ""; duck(0); }, free() { quiet(); clips?.forEach((v) => { v.el.removeAttribute("src"); v.el.load(); v.map.dispose(); }); still.dispose(); material.dispose(); } };
}
