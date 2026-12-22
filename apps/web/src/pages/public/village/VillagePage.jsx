import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUp, ArrowUpRight, BookOpen, CircleHelp, DoorOpen, Hand, Map as MapIcon, Volume2, VolumeX } from "lucide-react";
import { API_BASE } from "../../../config/apiBase";
import { projects } from "../../../data/projects";
import { servicePackages } from "../../../data/servicePackages";
import { useHeadMeta } from "../../../hooks/useHeadMeta";
import { useServicesFonts } from "../../../hooks/useServicesFonts";
import { DocScroll } from "../../../components/public/landing/Story";
import { EMAIL_CHANNELS, createMailtoUrl } from "../../../../../../packages/shared/emailChannels";
import { FREE_TOOLS as STALLS } from "../../../data/freeTools";
import { COPY, KEEPER_NAMES, KEEPERS } from "./copy";
import Smoke from "./Smoke";
import { PLACES, placeOf } from "./world";
import "./village.css";

// Trang chủ là một trò chơi: một ngôi làng Giáng Sinh mất màu, người xem tự đi tìm lại.
// CHỈ GIỚI THIỆU — không giá, không đặt hàng, không thanh toán.
// Không có WebGL, chọn giảm chuyển động hoặc bấm "Đọc trang thường": cùng nội dung, xếp thành trang đọc.
const NEW_YEAR = new Date(2027, 0, 1).getTime(), KEEP = "hugo-village", FACES = [["#d2303f", "#ffffff"], ["#1f8a5b", "#ffe08a"], ["#2b6fd0", "#ff8fa8"], ["#7a3f86", "#f5e9ff"]], CHIMES = ["#ff5f62", "#ffc94d", "#4fd68a", "#5fb4ff", "#a77bff"];
const shotUrl = (p) => `/project-screenshots/${p.id}/${p.cover || p.shots[0].src}.webp`;
const store = (box, key, value) => { try { if (value === undefined) return JSON.parse(box().getItem(key)); box().setItem(key, JSON.stringify(value)); } catch { /* bộ nhớ bị chặn: chơi vẫn được */ } return null; };
const session = () => window.sessionStorage, local = () => window.localStorage;
const fill = (text, n) => text.replace("{{n}}", n);
const Lines = ({ text }) => text.split("\n").map((line) => <span key={line}>{line}</span>);

function Countdown({ c }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const left = Math.max(0, Math.floor((NEW_YEAR - now) / 1000)); if (!left) return null;
  return <dl className="vl-count">{[Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].map((n, i) => <div key={c.units[i]}><dd>{String(n).padStart(2, "0")}</dd><dt>{c.units[i]}</dt></div>)}</dl>;
}
const Contact = ({ c, lang, children }) => <><div className="vl-row"><a className="vl-go" href={`${API_BASE}/contact/zalo`} target="_blank" rel="noreferrer">{c.write}<ArrowUpRight size={18} aria-hidden="true" /></a><a className="vl-quiet" href={createMailtoUrl(Object.keys(EMAIL_CHANNELS)[0], { lang })}>{c.mail}</a>{children}</div><p className="vl-note">{c.note}</p></>;

/** Nghe giai điệu chuông rồi bấm lại; mỗi lượt dài thêm một nốt. */
function Tune({ c, play }) {
  const [state, setState] = useState("idle"), [lit, setLit] = useState(-1), [song, setSong] = useState([]), [at, setAt] = useState(0), [best, setBest] = useState(() => store(local, `${KEEP}-tune`) || 0), timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (f, ms) => timers.current.push(setTimeout(f, ms)), ring = (i) => { play(i); setLit(i); later(() => setLit(-1), 260); };
  const show = (list) => { setSong(list); setAt(0); setState("listen"); list.forEach((n, i) => later(() => ring(n), 500 + i * 520)); later(() => setState("turn"), 500 + list.length * 520); };
  const grow = (list) => show([...list, Math.floor(Math.random() * 5)]);
  const press = (i) => { if (state !== "turn") return; ring(i); if (i !== song[at]) { setState("over"); return; } if (at + 1 < song.length) { setAt(at + 1); return; } if (song.length > best) { setBest(song.length); store(local, `${KEEP}-tune`, song.length); } setState("listen"); later(() => grow(song), 700); };
  return <><p className="vl-text" role="status">{state === "turn" ? c.tuneTurn : state === "over" ? c.tuneOver : c.tuneLede}</p>
    <div className="vl-chimes">{CHIMES.map((tone, i) => <button key={tone} type="button" aria-label={String(i + 1)} style={{ "--tone": tone }} data-lit={lit === i || undefined} disabled={state === "listen"} onClick={() => press(i)} />)}</div>
    <p className="vl-score"><span>{c.round} <b>{song.length}</b></span><span>{c.best} <b>{best}</b></span></p>
    {(state === "idle" || state === "over") && <button type="button" className="vl-go" onClick={() => grow([])}>{state === "over" ? c.again : c.tuneGo}</button>}</>;
}

/** Cùng nội dung với ngôi làng, xếp thành trang đọc: cho máy đọc màn hình, máy yếu và công cụ tìm kiếm. */
function Plain({ c, t, lang, works, onPlay }) {
  const list = (key) => { const value = t(key, { returnObjects: true }); return Array.isArray(value) ? value : []; };
  return <div className="vl-plain">
    <header><h1 translate="no">{c.plainHello}</h1><p>{c.plainLede}</p>{onPlay && <button type="button" className="vl-go" onClick={onPlay}>{c.play}<ArrowRight size={18} aria-hidden="true" /></button>}</header>
    <section><h2>{c.shops}</h2>{servicePackages.map((pkg) => <article key={pkg.id} style={{ "--tone": placeOf(pkg.id)?.tone }}><h3 translate="no">{pkg.name}</h3><p className="vl-lead">{t(`servicePkg.items.${pkg.id}.title`)}</p><p>{t(`servicePkg.items.${pkg.id}.lede`)}</p><ul>{list(`servicePkg.items.${pkg.id}.includes`).map((x) => <li key={x.title}><b>{x.title}</b> {x.body}</li>)}</ul><Link className="vl-quiet" to={`/services/${pkg.slug}`}>{c.detail}<ArrowRight size={16} aria-hidden="true" /></Link></article>)}</section>
    <section><h2>{c.market}</h2><ul className="vl-tools">{STALLS.map((s) => <li key={s.id}><a href={s.href} target="_blank" rel="noreferrer" style={{ "--tone": s.color }}><b translate="no">{s.name}</b><span>{s.about[lang] || s.about.en}</span></a></li>)}</ul></section>
    <section><h2>{c.works}</h2><ul className="vl-shots">{works.map((w) => <li key={w.id}><Link to={`/project/${w.id}`}><img src={shotUrl(w)} alt="" loading="lazy" /><b translate="no">{w.title}</b><span>{t(`projectsPage.items.${w.id}.tagline`, w.tagline)}</span></Link></li>)}</ul><Link className="vl-quiet" to="/project">{c.allWorks}</Link></section>
    <section className="vl-end"><h2>{c.yearLede}</h2><Countdown c={c} /><Contact c={c} lang={lang} /></section>
  </div>;
}

export default function VillagePage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "vi").slice(0, 2), c = COPY[lang] || COPY.en, names = KEEPER_NAMES[lang] || KEEPER_NAMES.en;
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []), phone = useMemo(() => window.matchMedia("(max-width: 820px), (pointer: coarse)").matches, []);
  const [plain, setPlain] = useState(calm), [broken, setBroken] = useState(false), [kept] = useState(() => store(session, KEEP));
  const [ready, setReady] = useState(false), [mode, setMode] = useState(kept ? "play" : "intro"), [look, setLook] = useState(() => store(local, `${KEEP}-look`) || 0), [sound, setSound] = useState(() => store(local, `${KEEP}-sound`) !== false);
  const [near, setNear] = useState(null), [panel, setPanel] = useState(null), [line, setLine] = useState(0), [found, setFound] = useState(() => kept?.found || []), [room, setRoom] = useState(null), [toast, setToast] = useState(null), [stars, setStars] = useState(null), [stick, setStick] = useState(null);
  const canvasRef = useRef(null), world = useRef(null), live = useRef({});
  const works = useMemo(() => projects.slice(0, 6), []);
  useServicesFonts();
  useHeadMeta({ title: "Hugo Studio — Hugo Wishpax", description: c.meta, canonicalUrl: "https://www.hugowishpax.studio/" });

  const list = useCallback((key) => { const value = t(key, { returnObjects: true }); return Array.isArray(value) ? value : []; }, [t]);
  const posters = useCallback((id) => [...list(`servicePkg.items.${id}.includes`), ...list(`servicePkg.items.${id}.warranty`)], [list]);
  const nameOf = (id) => names[id] || c.who[id]?.[0] || "";
  const say = useCallback((text, tone, big) => setToast({ text, tone, big, key: Date.now() }), []);
  const openPanel = useCallback((next) => { setPanel(next); setLine(0); world.current?.panel(next); if (next) world.current?.puff(); }, []);

  // Tiếng nói của người dẫn: mỗi dòng mới là một chuỗi âm
  useEffect(() => { if (panel?.kind === "npc") world.current?.say(panel.id, 9); }, [panel, line]);
  useEffect(() => { if (!toast) return undefined; const timer = setTimeout(() => setToast(null), toast.big ? 4200 : 2200); return () => clearTimeout(timer); }, [toast]);
  live.current = { panel, openPanel, mode, say, c, room, stars };

  useEffect(() => {
    if (plain) return undefined;
    let dead = false, off = () => {};
    Promise.all([import("./scene"), import("./people"), Promise.race([document.fonts?.load('800 40px "Bricolage Grotesque"'), new Promise((done) => { setTimeout(done, 1500); })]).catch(() => {})]).then(([{ createVillage }, { LOOKS }]) => {
      if (dead) return;
      const el = canvasRef.current, saved = store(session, KEEP), now = () => live.current;
      const v = createVillage(el, { phone, look: LOOKS[store(local, `${KEEP}-look`) || 0], kept: saved, stalls: STALLS, works: works.map((p) => ({ id: p.id, src: shotUrl(p) })), shops: servicePackages.map((p) => ({ id: p.id, name: p.name, items: posters(p.id) })), on: {
        ready: () => setReady(true), near: setNear, spot: setRoom, bell: (n) => now().say(now().c.bells[n - 1], "#ffcb6b"), win: () => now().openPanel({ kind: "win", id: "win" }),
        use: (x) => { if (x.kind !== "dog") now().openPanel(x); },
        found: (id, n) => { setFound((old) => (old.includes(id) ? old : [...old, id])); if (!world.current) return; const [title, text] = now().c.values[id]; now().say([title, text], placeOf(id).tone, true); if (n === PLACES.length) setTimeout(() => { if (!dead) now().openPanel({ kind: "year", id: "year" }); }, 7000); },
        star: (score, left, over) => { setStars(over ? null : { score, left }); if (over) { const best = Math.max(score, store(local, `${KEEP}-stars`) || 0); store(local, `${KEEP}-stars`, best); now().openPanel({ kind: "stars", id: "stars", score, best }); } },
      } });
      world.current = v; if (import.meta.env.DEV) window.__village = v;
      const save = () => { if (now().mode === "play") store(session, KEEP, v.keep()); }, saving = setInterval(save, 4000);
      // Bàn phím
      const held = new Set(), MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }, last = [0, 0.1];
      const push = () => { let x = 0, y = 0; for (const code of held) if (MOVE[code]) { x += MOVE[code][0]; y += MOVE[code][1]; } v.move(x, y, held.has("ShiftLeft") || held.has("ShiftRight")); };
      const typing = (e) => e.target.closest?.("input, textarea, select, details[open], [role=menu]") || e.metaKey || e.ctrlKey || e.altKey;
      const down = (e) => {
        if (now().mode !== "play" || typing(e)) return; const onButton = e.target.closest?.("a, button, summary");
        if (e.code === "Escape" && now().panel) { now().openPanel(null); return; }
        if (MOVE[e.code]) { e.preventDefault(); if (now().panel) now().openPanel(null); held.add(e.code); push(); } else if (e.code.startsWith("Shift")) { held.add(e.code); push(); } else if (e.code === "Space" && !onButton) { e.preventDefault(); if (!e.repeat) v.jump(); } else if (e.code === "KeyE" && !e.repeat) { if (now().panel) now().next?.(); else v.act(); } else if (e.code === "KeyF" && !e.repeat && !now().panel) v.throwAt(...last);
      };
      const up = (e) => { held.delete(e.code); push(); }, blur = () => { held.clear(); push(); save(); };
      // Chuột: kéo để nhìn quanh, bấm để đi tới. Ngón tay: kéo để đi, ngón thứ hai để nhìn quanh.
      const spot = (e) => { const r = el.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]; }, fingers = new Map(); let checked = 0;
      const press = (e) => { if (now().mode !== "play" || (e.pointerType === "mouse" && e.button > 0)) return; try { el.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp, far: 0, walk: e.pointerType !== "mouse" && ![...fingers.values()].some((f) => f.walk) }); };
      const drag = (e) => {
        if (e.pointerType === "mouse" && !fingers.size) { const [x, y] = spot(e); last[0] = x; last[1] = y; if (e.timeStamp - checked > 90) { checked = e.timeStamp; el.dataset.aim = v.hover(x, y); } return; }
        const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; f.far = Math.max(f.far, Math.hypot(f.x - f.sx, f.y - f.sy)); if (f.far < 9) return;
        if (!f.walk) { v.turn(dx * 0.0052, dy * 0.0036); return; } if (now().panel) now().openPanel(null);
        let x = f.x - f.sx, y = f.y - f.sy; const l = Math.hypot(x, y), max = 62; if (l > max) { x *= max / l; y *= max / l; } v.move(x / max, -y / max, l > max * 1.7); setStick({ x: f.sx, y: f.sy, dx: x, dy: y });
      };
      const lift = (e) => { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); const quick = e.timeStamp - f.t < 260; if (f.walk) { v.move(0, 0, false); setStick(null); if (quick && f.far > 34) { v.flick(f.x - f.sx, f.sy - f.y); return; } } if (f.far < 9 && e.type === "pointerup") { if (now().panel) now().openPanel(null); else v.tap(...spot(e)); } };
      const wheel = (e) => { e.preventDefault(); v.near(Math.exp(e.deltaY * 0.0012)); };
      const on = [[window, "resize", v.size], [window, "keydown", down], [window, "keyup", up], [window, "blur", blur], [window, "pagehide", save], [el, "pointerdown", press], [el, "pointermove", drag], [el, "pointerup", lift], [el, "pointercancel", lift], [el, "wheel", wheel, { passive: false }]];
      on.forEach(([to, name, f, how]) => to.addEventListener(name, f, how));
      off = () => { save(); clearInterval(saving); on.forEach(([to, name, f, how]) => to.removeEventListener(name, f, how)); v.free(); world.current = null; setReady(false); };
    }).catch((error) => { console.warn("Village scene unavailable, showing the plain page", error); if (!dead) { setBroken(true); setPlain(true); } });
    return () => { dead = true; off(); };
  }, [plain, phone, works, posters]);

  // Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên
  useEffect(() => { if (!ready || mode !== "play") return undefined; const go = () => world.current?.sound(sound); go(); window.addEventListener("pointerdown", go, { once: true }); return () => window.removeEventListener("pointerdown", go); }, [ready, mode, sound]);
  useEffect(() => { let off = false; if (ready) import("./people").then(({ LOOKS }) => { if (!off) world.current?.wear(LOOKS[look]); }); return () => { off = true; }; }, [look, ready]);

  const choose = (i) => { setLook(i); store(local, `${KEEP}-look`, i); };
  const begin = () => { setMode("play"); world.current?.sound(sound); world.current?.begin(); setTimeout(() => say(phone ? `${c.touch[0][0]}: ${c.touch[0][1]}` : `${c.keys[0][0]}: ${c.keys[0][1]}`, "#ffcb6b"), 2600); };
  const flip = () => { store(local, `${KEEP}-sound`, !sound); setSound(!sound); };
  const lead = (id) => { openPanel(null); world.current?.lead(id); };
  const game = (id) => { if (id === "tune") { openPanel({ kind: "tune", id: "tune" }); return; } openPanel(null); if (id === "stars") world.current?.stars(); else world.current?.bells(); };

  // Lời trong làn khói
  const placeList = <ul className="vl-places">{PLACES.map((p) => <li key={p.id}><button type="button" style={{ "--tone": p.tone }} data-found={found.includes(p.id) || undefined} onClick={() => lead(p.id)}><i aria-hidden="true" />{c.places[p.id]}</button></li>)}</ul>;
  let lines = [], title = "", sub = "", tone = "#ffcb6b", end = null; const kind = panel?.kind, id = panel?.id;
  if (kind === "npc" && KEEPERS[id]) { const pkg = servicePackages.find((p) => p.id === KEEPERS[id]), base = `servicePkg.items.${pkg.id}`; title = nameOf(id); sub = c.places[pkg.id]; tone = placeOf(pkg.id).tone; lines = [<><b>{t(`${base}.title`)}</b> {t(`${base}.lede`)}</>, <><b>{c.forWho}</b><ul>{list(`${base}.audience`).map((x) => <li key={x}>{x}</li>)}</ul></>, ...list(`${base}.faq`).slice(0, 2).map((q) => <><b>{q.question}</b> {q.answer}</>)]; end = <Link className="vl-go" to={`/services/${pkg.slug}`}>{c.detail}<ArrowRight size={18} aria-hidden="true" /></Link>; }
  else if (kind === "fire" || (kind === "npc" && id === "than")) { title = names.than; sub = c.places.fire; tone = placeOf("fire").tone; const base = "projectsPage.items.hugo-studio"; lines = [t(`${base}.summary`), ...list(`${base}.highlights`).map((x) => <><b>{x.title}.</b> {x.body}</>), t(`${base}.closing`)]; end = <a className="vl-go" href={`${API_BASE}/contact/zalo`} target="_blank" rel="noreferrer">{c.write}<ArrowUpRight size={18} aria-hidden="true" /></a>; }
  else if (kind === "npc" && panel.won) { [title, sub] = [c.tiWon[0], nameOf(id)]; lines = [c.tiWon[1]]; }
  else if (kind === "npc") { const w = c.who[id]; title = w[0]; sub = w[1]; lines = w[2]; if (id === "dom") end = placeList; if (id === "noel") end = <button type="button" className="vl-go" onClick={() => game("bells")}>{c.toBells}</button>; if (id === "luot") end = <button type="button" className="vl-go" onClick={() => game("stars")}>{c.startStars}</button>; if (id === "co") end = <Link className="vl-go" to="/project">{c.allWorks}<ArrowRight size={18} aria-hidden="true" /></Link>; }
  else if (kind === "poster") { const [shop, i] = id.split(":"), item = posters(shop)[+i], pkg = servicePackages.find((p) => p.id === shop); title = item?.title; sub = pkg.name; tone = placeOf(shop).tone; lines = [item?.body]; end = <Link className="vl-quiet" to={`/services/${pkg.slug}`}>{c.detail}<ArrowRight size={16} aria-hidden="true" /></Link>; }
  else if (kind === "stall") { const s = STALLS.find((x) => x.id === id); title = s.name; sub = c.places.market; tone = placeOf("market").tone; lines = [s.about[lang] || s.about.en]; end = <a className="vl-go" href={s.href} target="_blank" rel="noreferrer">{c.open} {s.name}<ArrowUpRight size={18} aria-hidden="true" /></a>; }
  else if (kind === "work") { const w = works.find((x) => x.id === id); title = w.title; sub = c.places.works; tone = placeOf("works").tone; lines = [t(`projectsPage.items.${id}.tagline`, w.tagline)]; end = <div className="vl-row"><Link className="vl-go" to={`/project/${id}`}>{c.view}<ArrowRight size={18} aria-hidden="true" /></Link>{w.url && <a className="vl-quiet" href={w.url} target="_blank" rel="noreferrer">{c.site}<ArrowUpRight size={16} aria-hidden="true" /></a>}</div>; }
  else if (kind === "map") { title = c.map; lines = [c.mapLede]; end = placeList; }
  else if (kind === "help") { title = c.help; end = <><Keys c={c} phone={phone} /><div className="vl-row"><button type="button" className="vl-quiet" onClick={() => setPlain(true)}>{c.quiet}</button>{c.legal.map(([to, name]) => <Link key={to} className="vl-quiet" to={to}>{name}</Link>)}</div></>; }
  else if (kind === "win") { title = c.winTitle; lines = [c.winLede]; end = <Games c={c} onPick={game} />; }
  else if (kind === "stars") { title = c.starEnd; lines = [<span key="s" className="vl-big">{panel.score} {c.stars}</span>, ]; sub = `${c.best}: ${panel.best}`; end = <Games c={c} onPick={game} />; }
  else if (kind === "tune") { [title] = c.games.tune; end = <Tune c={c} play={(i) => world.current?.note(i)} />; }
  else if (kind === "year") { title = c.yearTitle; end = <><Countdown c={c} /><p className="vl-text">{c.yearLede}</p><Contact c={c} lang={lang}><button type="button" className="vl-quiet" onClick={() => openPanel(null)}>{c.keep}</button></Contact></>; }
  const more = line < lines.length - 1; live.current.next = () => (more ? setLine(line + 1) : openPanel(null));
  const label = near && (near.kind === "npc" ? fill(c.act.npc, nameOf(near.id)) : near.kind === "stall" ? fill(c.act.stall, STALLS.find((s) => s.id === near.id)?.name) : near.kind === "work" ? fill(c.act.work, works.find((w) => w.id === near.id)?.title) : near.kind === "poster" ? `${c.act.poster}: ${posters(near.id.split(":")[0])[+near.id.split(":")[1]]?.title.replace(/[.。]$/, "")}` : c.act[near.kind]);

  if (plain) return <div className="vl is-plain" data-lg-off><DocScroll /><Plain c={c} t={t} lang={lang} works={works} onPlay={broken ? null : () => { setMode(store(session, KEEP) ? "play" : "intro"); setPanel(null); setPlain(false); }} /></div>;
  const sideTools = [[MapIcon, c.map, () => openPanel(kind === "map" ? null : { kind: "map", id: "map" })], [sound ? Volume2 : VolumeX, sound ? c.soundOff : c.soundOn, flip, sound], [CircleHelp, c.help, () => openPanel(kind === "help" ? null : { kind: "help", id: "help" })], [BookOpen, c.quiet, () => setPlain(true)]];
  return (
    <div className={`vl is-game${ready ? " is-ready" : ""}${panel ? " has-panel" : ""}`} data-lg-off>
      <canvas ref={canvasRef} className="vl-canvas" aria-label={c.meta} role="img" />
      <div className="vl-load" role="status" aria-hidden={ready}><i aria-hidden="true" /><p>{c.loading}</p></div>

      {mode === "intro" && ready && <Smoke className="vl-intro" from={1} still={calm} labelledBy="vl-hello">
        <h1 id="vl-hello"><Lines text={c.hello} /></h1><p className="vl-text">{c.lede}</p>
        <fieldset className="vl-faces"><legend>{c.pick}</legend>{FACES.map(([coat, trim], i) => <button key={coat} type="button" aria-pressed={look === i} aria-label={c.looks[i]} title={c.looks[i]} style={{ "--a": coat, "--b": trim }} onClick={() => choose(i)} />)}<span aria-hidden="true">{c.looks[look]}</span></fieldset>
        <div className="vl-row"><button type="button" className="vl-go" onClick={begin}>{c.start}<ArrowRight size={18} aria-hidden="true" /></button><button type="button" className="vl-quiet" onClick={() => setPlain(true)}>{c.quiet}</button></div>
        <Keys c={c} phone={phone} /><p className="vl-note">{c.soundNote}</p>
      </Smoke>}

      {panel && <Smoke key={`${kind}:${id}`} className={`vl-panel is-${kind}`} tone={tone} still={calm} onClose={() => openPanel(null)} closeLabel={c.close} labelledBy="vl-title">
        {sub && <p className="vl-sub">{sub}</p>}<h2 id="vl-title"><Lines text={title || ""} /></h2>
        {lines.length > 0 && <div key={line} className="vl-line" aria-live="polite">{lines[line]}</div>}
        {more ? <button type="button" className="vl-go" onClick={() => setLine(line + 1)}>{c.next}<small>{line + 1}/{lines.length}</small></button> : end}
        {more && id === "dom" && <div className="vl-soon">{placeList}</div>}
      </Smoke>}

      {mode === "play" && ready && <>
        <div className="vl-colours" role="img" aria-label={`${c.found}: ${found.length}/${PLACES.length}`}>{PLACES.map((p) => <i key={p.id} style={{ "--tone": p.tone }} data-found={found.includes(p.id) || undefined} />)}</div>
        <div className="vl-tools-bar">{sideTools.map(([Icon, name, act, on]) => <button key={name} type="button" aria-label={name} title={name} aria-pressed={on} onClick={(e) => { act(); e.currentTarget.blur(); }}><Icon size={20} aria-hidden="true" /></button>)}</div>
        {room && !panel && <button type="button" className="vl-leave" onClick={() => world.current?.leave()}><DoorOpen size={19} aria-hidden="true" />{c.leave}</button>}
        {near && !panel && !stars && <button type="button" className="vl-prompt" onClick={() => world.current?.act()}>{phone ? <Hand size={19} aria-hidden="true" /> : <kbd>E</kbd>}{label}</button>}
        {phone && !panel && <button type="button" className="vl-jump" aria-label={c.jump} onPointerDown={() => world.current?.jump()}><ArrowUp size={24} aria-hidden="true" /></button>}
        {stars && <p className="vl-timer" role="timer"><b>{stars.score}</b> {c.stars}<span>{stars.left}s</span></p>}
        {stick && <i className="vl-stick" aria-hidden="true" style={{ left: stick.x, top: stick.y }}><i style={{ transform: `translate(${stick.dx}px, ${stick.dy}px)` }} /></i>}
      </>}
      {toast && <p key={toast.key} className={`vl-toast${toast.big ? " is-big" : ""}`} role="status" style={{ "--tone": toast.tone }}>{toast.big ? <><b>{toast.text[0]}</b><span>{toast.text[1]}</span></> : toast.text}</p>}
    </div>
  );
}
const Keys = ({ c, phone }) => <ul className="vl-keys">{(phone ? c.touch : c.keys).map(([key, does]) => <li key={key}><kbd>{key}</kbd>{does}</li>)}</ul>;
const Games = ({ c, onPick }) => <ul className="vl-games">{Object.entries(c.games).map(([id, [name, about]]) => <li key={id}><button type="button" onClick={() => onPick(id)}><b>{name}</b><span>{about}</span></button></li>)}</ul>;
