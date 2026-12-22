import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, BookOpen, Camera, CircleHelp, DoorOpen, Eye, Map as MapIcon, Stamp, Volume2, VolumeX } from "lucide-react";
import { API_BASE } from "../../../config/apiBase";
import { servicePackages } from "../../../data/servicePackages";
import { FREE_TOOLS as STALLS } from "../../../data/freeTools";
import { KEEPER_NAMES, KEEPERS } from "./copy";
import { Contact, Countdown, FILM, POSTER, Screen, shotUrl, WORKS } from "./parts";
import Smoke from "./Smoke";
import { Calendar, cityText, ErrandBar, FestBar, Friend, GameCard, Giver, Hud, hush, Passport, Result, Santa, speakLine, townOf, useCity, Wardrobe } from "./city/panels";
import { HEARTS } from "./city/folk";
import { SHOPS } from "./city/tales.js";
import { gameOf, medalOf } from "./city/plan";
import { PLACES, placeOf } from "./world";

// Bản chơi, chỉ dành cho máy tính: đêm thắp cây thông ở một ngôi làng Giáng Sinh. CHỈ GIỚI THIỆU: không giá, không đặt hàng, không thanh toán.
const KEEP = "hugo-village", CHIMES = ["#ff5f62", "#ffc94d", "#4fd68a", "#5fb4ff", "#a77bff"];
const BULB = { 5: "#6db8ff", 4: "#5fe08f", 3: "#ffd27a", 2: "#ff9ad5", 1: "#ff5a4f" };
const store = (box, key, value) => { try { if (value === undefined) return JSON.parse(box().getItem(key)); box().setItem(key, JSON.stringify(value)); } catch { /* bộ nhớ bị chặn: chơi vẫn được */ } return null; };
const session = () => window.sessionStorage, local = () => window.localStorage;
const fill = (text, n) => text.replace("{{n}}", n);
const Lines = ({ text }) => text.split("\n").map((line) => <span key={line}>{line}</span>);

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

export default function Game({ c, lang, onRead, onBroken }) {
  const { t } = useTranslation(), k = cityText(lang), city = useCity(), [hud, setHud] = useState(null), [playing, setPlaying] = useState(null), [fest, setFest] = useState(null), [errand, setErrand] = useState(null), [far, setFar] = useState(0), [eyes, setEyes] = useState(false);
  const names = KEEPER_NAMES[lang] || KEEPER_NAMES.en;
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []), [kept] = useState(() => { const old = store(session, KEEP); return old?.v === 2 ? old : null; });
  const [ready, setReady] = useState(false), [mode, setMode] = useState(kept ? "play" : "intro"), [sound, setSound] = useState(() => store(local, `${KEEP}-sound`) !== false);
  const [near, setNear] = useState(null), [panel, setPanel] = useState(null), [line, setLine] = useState(0), [found, setFound] = useState(() => kept?.found || []), [room, setRoom] = useState(null), [toast, setToast] = useState(null), [stars, setStars] = useState(null), [screen, setScreen] = useState(null);
  const canvasRef = useRef(null), world = useRef(null), live = useRef({});

  const list = useCallback((key) => { const value = t(key, { returnObjects: true }); return Array.isArray(value) ? value : []; }, [t]);
  const posters = useCallback((id) => list(`servicePkg.items.${id}.includes`), [list]);
  const nameOf = (id) => names[id] || c.who[id]?.[0] || "";
  const say = useCallback((text, tone, big) => setToast({ text, tone, big, key: Date.now() }), []);
  const openPanel = useCallback((next) => { setPanel(next); setLine(0); world.current?.panel(next); if (next) world.current?.puff(); }, []);

  // Tiếng nói của người dẫn: mỗi dòng mới là một chuỗi âm
  useEffect(() => { if (panel?.kind === "npc") world.current?.say(panel.id, 9); }, [panel, line]);
  useEffect(() => { if (!toast) return undefined; const timer = setTimeout(() => setToast(null), toast.big === "count" ? 950 : toast.big ? 4200 : 2200); return () => clearTimeout(timer); }, [toast]);
  const look = (own) => { const i = world.current.view(own); setEyes(i === 3); say(k.views[i], "#ffcb6b"); };
  live.current = { onBroken, panel, openPanel, setScreen, mode, say, c, room, stars, k, city, playing, sound, look };

  useEffect(() => {
    let dead = false, off = () => {};
    Promise.all([import("./scene"), Promise.race([document.fonts?.load('800 40px "Bricolage Grotesque"'), new Promise((done) => { setTimeout(done, 1500); })]).catch(() => {})]).then(([{ createVillage }]) => {
      if (dead) return;
      const el = canvasRef.current, saved = store(session, KEEP)?.v === 2 ? store(session, KEEP) : null, now = () => live.current;
      const v = createVillage(el, { town: townOf(lang), film: POSTER, kept: saved, stalls: STALLS, works: WORKS.map((p) => ({ id: p.id, title: p.title, src: shotUrl(p) })), shops: servicePackages.map((p) => ({ id: p.id, name: p.name, items: posters(p.id) })), on: {
        ready: () => setReady(true), near: setNear, spot: setRoom, bell: (n) => now().say(now().c.bells[n - 1], "#ffcb6b"), win: () => now().openPanel({ kind: "win", id: "win" }),
        use: (x) => { if (x.kind === "film") now().setScreen({ film: true, title: now().c.film[0], src: FILM }); else if (x.kind !== "dog") now().openPanel(x); },
        show: (x) => { if (x) now().say(x === "gather" || x === "lit" ? now().c.show[x] : [String(x), ""], x === "lit" ? "#ffe08a" : BULB[x] || "#ffcb6b", typeof x === "number" ? "count" : true); },
        found: (id, n) => { setFound((old) => (old.includes(id) ? old : [...old, id])); if (!world.current) return; const [title, text] = now().c.values[id]; now().say([title, text], placeOf(id).tone, true); if (n === PLACES.length) setTimeout(() => { if (!dead) now().openPanel({ kind: "year", id: "year" }); }, 7000); },
        plus: (n) => now().say(n > 0 ? `+${n}` : `${n}s`, n > 0 ? "#ffe08a" : "#ff8f8f"), hud: setHud, play: (id) => { setPlaying(id); if (id === "deer") now().say(now().k.ride, "#ffcb6b"); },
        fest: (x) => { if (x?.end) now().say(now().k.fest[x.id][2].replace("{{n}}", x.n), "#ffe08a"); else { setFest(x); if (x?.begin) now().say(now().k.fest[x.id][0].split("\n"), "#ffe08a", true); } },
        result: ({ id, score, why }) => { const { city: box } = now(), old = box.save.best[id] || 0; box.score(id, score); now().openPanel({ kind: "result", id: `result-${id}`, game: id, score, why, fresh: score > old }); if (!box.save.full && medalOf(id, score) && !medalOf(id, old) && box.stamps === 7) { box.crown(); v.state.party = 30; now().say(now().k.full, "#ffe08a", true); } },
        errand: setErrand, far: setFar, note: (text) => now().say(text, "#ffe08a"),
        greet: (id, show) => { const { k: w, city: box, sound: loud } = now(), hi = w.folk.hi[id]; if (hi && box.save.met.includes(id)) { show(box.save.helped.includes(id) ? hi[2] : hi[1]); v.city.talk(id); } else { show(hi ? hi[0] : w.folk.host[id]); speakLine(world, lang, `${id}-hi`, id, loud); } },
        helped: (id, by) => { const { city: box } = now(), fresh = !box.save.helped.includes(id); box.help(id); now().openPanel({ kind: "friend", id: by, thanks: id, by }); if (fresh && box.save.helped.length === HEARTS - 1) { v.state.party = 24; setTimeout(() => { if (!dead) now().say(now().k.folk.all, "#ffe08a", true); }, 2500); } },
        star: (score, left, over) => { setStars(over ? null : { score, left }); if (over) { const best = Math.max(score, store(local, `${KEEP}-stars`) || 0); store(local, `${KEEP}-stars`, best); now().openPanel({ kind: "stars", id: "stars", score, best }); } },
      } });
      world.current = v; if (now().city.save.look) v.city?.wear(now().city.save.look); v.city?.settle(now().city.save.helped); if (import.meta.env.DEV) window.__village = v;
      const save = () => { if (now().mode === "play" && !v.city?.ride) store(session, KEEP, { v: 2, ...v.keep() }); }, saving = setInterval(save, 4000);
      // Bàn phím
      const held = new Set(), MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
      const push = () => { let x = 0, y = 0, turn = 0; for (const code of held) if (MOVE[code]) { if (v.state.view === 3 && MOVE[code][0] && code.startsWith("Arrow")) { turn += MOVE[code][0]; continue; } x += MOVE[code][0]; y += MOVE[code][1]; } v.state.in.turn = turn; v.move(x, y, held.has("ShiftLeft") || held.has("ShiftRight")); };
      const typing = (e) => e.target.closest?.("input, textarea, select, details[open], [role=menu]") || e.metaKey || e.ctrlKey || e.altKey;
      const down = (e) => {
        if (now().mode !== "play" || typing(e)) return; const onButton = e.target.closest?.("a, button, summary");
        if (e.code === "Escape" && now().panel) { now().openPanel(null); return; }
        if (MOVE[e.code]) { e.preventDefault(); if (now().panel?.kind === "result") return; if (now().panel) now().openPanel(null); held.add(e.code); push(); if (!e.repeat) v.key(e.code); } else if (e.code.startsWith("Shift")) { held.add(e.code); push(); } else if (e.code === "Space" && !onButton) { e.preventDefault(); v.lift(true); if (!e.repeat && !now().panel && !v.key(e.code)) v.jump(); } else if (/^Digit[1-4]$/.test(e.code) && !e.repeat) v.key(e.code); else if ((e.code === "KeyV" || e.code === "KeyC") && !e.repeat && !now().panel) now().look(e.code === "KeyV"); else if (e.code === "Escape" && v.city?.ride) v.city.quit(); else if (e.code === "KeyE" && !e.repeat && !v.city?.ride) { if (now().panel) now().next?.(); else v.act(); } else if (e.code === "KeyF" && !e.repeat && !now().panel) v.toss();
      };
      const up = (e) => { held.delete(e.code); push(); if (e.code === "Space") v.lift(false); }, blur = () => { held.clear(); push(); v.lift(false); save(); };
      // Kéo để nhìn quanh, bấm để đi tới
      const spot = (e) => { const r = el.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]; }; let checked = 0, grab = null;
      const press = (e) => { if (now().mode !== "play" || e.button > 0) return; el.setPointerCapture(e.pointerId); grab = { x: e.clientX, y: e.clientY, far: 0 }; };
      const drag = (e) => { const [x, y] = spot(e); if (!grab) { if (e.timeStamp - checked > 90) { checked = e.timeStamp; el.dataset.aim = v.hover(x, y); } return; } const dx = e.clientX - grab.x, dy = e.clientY - grab.y; grab.x = e.clientX; grab.y = e.clientY; grab.far += Math.hypot(dx, dy); if (grab.far > 6) v.turn(dx * 0.0052, dy * 0.0036); };
      const lift = (e) => { const g = grab; grab = null; if (!g || g.far > 6 || e.type !== "pointerup") return; if (now().panel) now().openPanel(null); else v.tap(...spot(e)); };
      const wheel = (e) => { e.preventDefault(); v.near(Math.exp(e.deltaY * 0.0012)); };
      const on = [[window, "resize", v.size], [window, "keydown", down], [window, "keyup", up], [window, "blur", blur], [window, "pagehide", save], [el, "pointerdown", press], [el, "pointermove", drag], [el, "pointerup", lift], [el, "pointercancel", lift], [el, "wheel", wheel, { passive: false }]];
      on.forEach(([to, name, f, how]) => to.addEventListener(name, f, how));
      off = () => { save(); clearInterval(saving); on.forEach(([to, name, f, how]) => to.removeEventListener(name, f, how)); v.free(); world.current = null; setReady(false); };
    }).catch((error) => { console.warn("Village scene unavailable, showing the scrolling page", error); if (!dead) live.current.onBroken(); });
    return () => { dead = true; off(); };
  }, [posters, lang]);

  // Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên
  useEffect(() => { if (!ready || mode !== "play") return undefined; const go = () => world.current?.sound(sound); go(); window.addEventListener("pointerdown", go, { once: true }); return () => window.removeEventListener("pointerdown", go); }, [ready, mode, sound]);
  // Trang khác đang mở bên trên: ngôi làng ngừng vẽ và im tiếng, máy chỉ lo một cảnh
  useEffect(() => { if (!ready) return undefined; world.current?.rest(Boolean(screen)); if (screen) world.current?.sound(false); return () => { if (screen) world.current?.sound(sound); }; }, [screen, ready, sound]);

  const begin = (far) => { if (far === true) { setMode("play"); world.current?.sound(sound); world.current?.begin(); world.current?.city?.enter(); return; } setMode("play"); world.current?.sound(sound); world.current?.begin(); setTimeout(() => say(`${c.keys[0][0]}: ${c.keys[0][1]}`, "#ffcb6b"), 1700); };
  const flip = () => { hush(); store(local, `${KEEP}-sound`, !sound); setSound(!sound); };
  const lead = (id) => { openPanel(null); world.current?.lead(id); };
  const game = (id) => { if (id === "tune") { openPanel({ kind: "tune", id: "tune" }); return; } openPanel(null); if (id === "stars") world.current?.stars(); else if (id === "tree") world.current?.again(); else world.current?.bells(); };

  // Lời trong làn khói
  const placeList = <ul className="vl-places">{PLACES.map((p) => <li key={p.id}><button type="button" style={{ "--tone": p.tone }} data-found={found.includes(p.id) || undefined} onClick={() => lead(p.id)}><i aria-hidden="true" />{c.places[p.id]}</button></li>)}</ul>;
  let lines = [], title = "", sub = "", tone = "#ffcb6b", end = null; const kind = panel?.kind, id = panel?.id;
  if (kind === "npc" && KEEPERS[id]) { const pkg = servicePackages.find((p) => p.id === KEEPERS[id]), base = `servicePkg.items.${pkg.id}`; title = nameOf(id); sub = c.places[pkg.id]; tone = placeOf(pkg.id).tone; lines = [<><b>{t(`${base}.title`)}</b> {t(`${base}.lede`)}</>, <><b>{t("servicePkg.gets")}</b><ul>{list(`${base}.includes`).map((x) => <li key={x.title}>{x.title}</li>)}</ul></>]; end = <Link className="vl-go" to={`/web/${pkg.slug}`}>{c.detail}<ArrowRight size={18} aria-hidden="true" /></Link>; }
  else if (kind === "fire" || (kind === "npc" && id === "than")) { title = names.than; sub = c.places.fire; tone = placeOf("fire").tone; const base = "projectsPage.items.hugo-studio"; lines = [t(`${base}.summary`), ...list(`${base}.highlights`).map((x) => <><b>{x.title}.</b> {x.body}</>), t(`${base}.closing`)]; end = <a className="vl-go" href={`${API_BASE}/contact/zalo`} target="_blank" rel="noreferrer">{c.write}<ArrowUpRight size={18} aria-hidden="true" /></a>; }
  else if (kind === "npc" && panel.won) { [title, sub] = [c.tiWon[0], nameOf(id)]; lines = [c.tiWon[1]]; }
  else if (kind === "npc") { const w = c.who[id]; title = w[0]; sub = w[1]; lines = w[2]; if (id === "dom") end = placeList; if (id === "noel") end = <button type="button" className="vl-go" onClick={() => game("bells")}>{c.toBells}</button>; if (id === "luot") end = <button type="button" className="vl-go" onClick={() => game("stars")}>{c.startStars}</button>; if (id === "man") end = <button type="button" className="vl-go" onClick={() => { openPanel(null); setScreen({ film: true, title: c.film[0], src: FILM }); }}>{c.act.film}</button>; }
  else if (kind === "poster") { const [shop, i] = id.split(":"), item = posters(shop)[+i], pkg = servicePackages.find((p) => p.id === shop); title = item?.title; sub = pkg.name; tone = placeOf(shop).tone; lines = [item?.body || t(`servicePkg.items.${shop}.lede`)]; end = <Link className="vl-quiet" to={`/web/${pkg.slug}`}>{c.detail}<ArrowRight size={16} aria-hidden="true" /></Link>; }
  else if (kind === "stall") { const s = STALLS.find((x) => x.id === id); title = s.name; sub = c.places.market; tone = placeOf("market").tone; lines = [s.about[lang] || s.about.en]; end = <a className="vl-go" href={s.href} target="_blank" rel="noreferrer">{c.open} {s.name}<ArrowUpRight size={18} aria-hidden="true" /></a>; }
  else if (kind === "work") { const w = WORKS.find((x) => x.id === id); title = w.title; sub = c.places.works; tone = placeOf("works").tone; lines = [t(`projectsPage.items.${id}.tagline`, w.tagline)]; end = <div className="vl-row">{w.embed && <button type="button" className="vl-go" onClick={() => setScreen({ title: w.title, src: w.url })}>{c.tryIt}<ArrowRight size={18} aria-hidden="true" /></button>}<Link className={w.embed ? "vl-quiet" : "vl-go"} to={`/project/${id}`}>{c.view}</Link>{!w.embed && w.url && <a className="vl-quiet" href={w.url} target="_blank" rel="noreferrer">{c.site}<ArrowUpRight size={16} aria-hidden="true" /></a>}</div>; }
  else if (kind === "map") { title = c.map; lines = [c.mapLede]; end = placeList; }
  else if (kind === "help") { title = c.help; end = <><Keys c={{ keys: [...c.keys, ...k.keys] }} /><div className="vl-row"><button type="button" className="vl-quiet" onClick={onRead}>{c.quiet}</button>{c.legal.map(([to, name]) => <Link key={to} className="vl-quiet" to={to}>{name}</Link>)}</div><p className="vl-note"><a href="https://elevenlabs.io" target="_blank" rel="noreferrer">{k.folk.credit}</a></p></>; }
  else if (kind === "win") { title = c.winTitle; lines = [c.winLede]; end = <Games c={c} onPick={game} />; }
  else if (kind === "stars") { title = c.starEnd; lines = [<span key="s" className="vl-big">{panel.score} {c.stars}</span>, ]; sub = `${c.best}: ${panel.best}`; end = <Games c={c} onPick={game} />; }
  else if (kind === "tune") { [title] = c.games.tune; end = <Tune c={c} play={(i) => world.current?.note(i)} />; }
  else if (kind === "year") { title = c.yearTitle; end = <><Countdown c={c} /><p className="vl-text">{c.yearLede}</p><Contact c={c} lang={lang}><button type="button" className="vl-quiet" onClick={() => openPanel(null)}>{c.keep}</button></Contact></>; }
  else if (kind === "game") { title = k.games[id]; sub = `${k.host[id]} · ${k.from[id]}`; tone = gameOf(id).tone; end = <GameCard k={k} id={id} city={city} onPlay={() => { openPanel(null); world.current?.city.start(id); }} />; }
  else if (kind === "result") { const n = medalOf(panel.game, panel.score); title = n ? k.win[n - 1] : k.lose; sub = k.games[panel.game]; tone = gameOf(panel.game).tone; end = <Result k={k} panel={panel} onAgain={() => { openPanel(null); world.current?.city.start(panel.game); }} onBack={() => openPanel(null)} />; }
  else if (kind === "passport") { title = k.passport; sub = `${city.stamps}/8 ${k.stamps}`; end = <Passport k={k} city={city} onGo={(x) => { openPanel(null); world.current?.city.down(); world.current?.city.go(x); }} />; }
  else if (kind === "santa") { title = c.who.noel[0]; sub = k.santaSub; tone = "#ff5f62"; end = <Santa k={k} lang={lang} sound={sound} world={world} onGift={() => openPanel({ kind: "giver", id: "giver" })} />; }
  else if (kind === "giver") { [title, sub] = k.giver; tone = "#ff5f62"; end = <Giver k={k} city={city} onOpen={() => world.current?.city.give()} onWear={(i) => world.current?.city.wear(i)} />; }
  else if (kind === "calendar") { [title] = k.calendar; tone = "#5fe08f"; end = <Calendar k={k} city={city} />; }
  else if (kind === "wardrobe") { [title] = k.wardrobe; tone = "#c78bff"; end = <Wardrobe k={k} city={city} onWear={(i) => world.current?.city.wear(i)} />; }
  else if (kind === "friend") { [title, sub] = k.folk.who[id]; tone = "#ff9ab0"; end = <Friend key={panel.thanks || id} k={k} lang={lang} id={id} thanks={panel.thanks} by={panel.by} city={city} world={world} sound={sound} job={errand?.id} onAsk={(x) => { openPanel(null); world.current?.city.ask(x); }} />; }
  else if (kind === "shop") { const shop = SHOPS[lang] || SHOPS.en, [name, about, ...goods] = shop[id]; title = name; tone = "#ffb65c"; lines = [about]; end = <><ul className="vl-goods">{goods.map(([thing, price]) => <li key={thing}><b>{thing}</b>{price && <span>{price} 🍬</span>}</li>)}</ul>{id === "tech" ? <Link className="vl-go" to="/#web">{k.slideSite}<ArrowRight size={18} aria-hidden="true" /></Link> : <p className="vl-note">{shop.note}</p>}</>; }
  else if (kind === "goat" || kind === "church") { [title, sub, lines] = k[kind]; }
  else if (kind === "board") { title = k.board; tone = "#5fb4ff"; lines = [k.boardLede]; end = <div className="vl-row"><Link className="vl-go" to="/#web">{k.slideSite}<ArrowRight size={18} aria-hidden="true" /></Link>{STALLS.map((x) => <a key={x.id} className="vl-quiet" href={x.href} target="_blank" rel="noreferrer">{x.name}<ArrowUpRight size={16} aria-hidden="true" /></a>)}</div>; }
  const more = line < lines.length - 1; live.current.next = () => (more ? setLine(line + 1) : openPanel(null));
  const label = near && (near.kind === "friend" ? fill(k.folk.talk, k.folk.who[near.id][0]) : near.kind === "pick" ? k.folk.pick[near.id.replace(/\d/, "")] : near.kind === "shop" ? `${(SHOPS[lang] || SHOPS.en).see}: ${(SHOPS[lang] || SHOPS.en)[near.id][0]}` : near.kind === "game" ? fill(k.act.game, k.games[near.id]) : k.act[near.kind] ? k.act[near.kind] : near.kind === "npc" ? fill(c.act.npc, nameOf(near.id)) : near.kind === "stall" ? fill(c.act.stall, STALLS.find((s) => s.id === near.id)?.name) : near.kind === "work" ? fill(c.act.work, WORKS.find((w) => w.id === near.id)?.title) : near.kind === "poster" ? `${c.act.poster}: ${posters(near.id.split(":")[0])[+near.id.split(":")[1]]?.title.replace(/[.。]$/, "")}` : c.act[near.kind]);

  const tools = [[[Stamp, k.passport, () => openPanel(kind === "passport" ? null : { kind: "passport", id: "passport" })], [MapIcon, c.map, () => openPanel(kind === "map" ? null : { kind: "map", id: "map" })], [CircleHelp, c.help, () => openPanel(kind === "help" ? null : { kind: "help", id: "help" })]], [[Eye, k.eyes, () => look(true), eyes], [Camera, k.view, () => look(false)], [sound ? Volume2 : VolumeX, sound ? c.soundOff : c.soundOn, flip, sound], [BookOpen, c.quiet, onRead]]];
  return (
    <div className={`vl is-game${ready ? " is-ready" : ""}${panel ? " has-panel" : ""}`} data-lg-off>
      <canvas ref={canvasRef} className="vl-canvas" aria-label={c.meta} role="img" />
      <div className="vl-load" role="status" aria-hidden={ready}><i aria-hidden="true" /><p>{c.loading}</p></div>

      {/* Lời mở đầu chỉ là một tấm thẻ nhỏ ở góc, để ngôi làng tự nói. Phím bấm nằm trong gợi ý từng bước và nút trợ giúp. */}
      {mode === "intro" && ready && <section className="vl-intro" aria-labelledby="vl-hello">
        <h1 id="vl-hello">{c.hello.replace("\n", lang === "zh" ? "" : " ")}</h1>
        <div className="vl-row"><button type="button" className="vl-go" onClick={begin}>{c.start}<ArrowRight size={17} aria-hidden="true" /></button><button type="button" className="vl-quiet" onClick={() => begin(true)}>{k.go}</button><button type="button" className="vl-quiet" onClick={onRead}>{c.quiet}</button></div>
      </section>}

      {panel && <Smoke key={`${kind}:${id}`} className={`vl-panel is-${kind}`} tone={tone} still={calm} onClose={() => openPanel(null)} closeLabel={c.close} labelledBy="vl-title">
        {sub && <p className="vl-sub">{sub}</p>}<h2 id="vl-title"><Lines text={title || ""} /></h2>
        {lines.length > 0 && <div key={line} className="vl-line" aria-live="polite">{lines[line]}</div>}
        {more ? <button type="button" className="vl-go" onClick={() => setLine(line + 1)}>{c.next}<small>{line + 1}/{lines.length}</small></button> : end}
        {more && id === "dom" && <div className="vl-soon">{placeList}</div>}
      </Smoke>}

      {mode === "play" && ready && <>
        {eyes && !panel && !hud && <i className="vl-cross" aria-hidden="true" />}
        {hud && !panel && <Hud k={k} hud={hud} onQuit={() => world.current?.city.quit()} />}{errand && !panel && !hud && !fest && <ErrandBar k={k} errand={errand} far={far} onDrop={() => world.current?.city.drop()} />}{fest && !panel && !hud && <FestBar k={k} fest={fest} />}{playing === "deer" && !panel && <button type="button" className="vl-prompt" onClick={() => world.current?.act()}><kbd>E</kbd>{k.act.down}</button>}
        <div className="vl-colours" hidden={Boolean(hud || fest || errand)} role="img" aria-label={`${c.found}: ${found.length}/${PLACES.length}`}>{PLACES.map((p) => <i key={p.id} style={{ "--tone": p.tone }} data-found={found.includes(p.id) || undefined} />)}</div>
        {tools.map((side, i) => <div key={i} className={`vl-tools-bar is-${i ? "right" : "left"}`}>{side.map(([Icon, name, act, on]) => <button key={name} type="button" aria-label={name} title={name} aria-pressed={on} onClick={(e) => { act(); e.currentTarget.blur(); }}><Icon size={20} aria-hidden="true" /></button>)}</div>)}
        {room && !panel && <button type="button" className="vl-leave" onClick={() => world.current?.leave()}><DoorOpen size={19} aria-hidden="true" />{c.leave}</button>}
        {near && !panel && !stars && !hud && <button type="button" className="vl-prompt" onClick={() => world.current?.act()}><kbd>E</kbd>{label}</button>}
        {stars && <p className="vl-timer" role="timer"><b>{stars.score}</b> {c.stars}<span>{stars.left}s</span></p>}
      </>}
      {toast && <p key={toast.key} className={`vl-toast${toast.big ? " is-big" : ""}${toast.big === "count" ? " is-count" : ""}`} role="status" style={{ "--tone": toast.tone }}>{toast.big ? <><b>{toast.text[0]}</b><span>{toast.text[1]}</span></> : toast.text}</p>}
      {screen && <Screen key={screen.src} c={c} {...screen} onClose={() => setScreen(null)} />}
    </div>
  );
}
const Keys = ({ c }) => <ul className="vl-keys">{c.keys.map(([key, does]) => <li key={key}><kbd>{key}</kbd>{does}</li>)}</ul>;
const Games = ({ c, onPick }) => <ul className="vl-games">{Object.entries(c.games).map(([id, [name, about]]) => <li key={id}><button type="button" onClick={() => onPick(id)}><b>{name}</b><span>{about}</span></button></li>)}</ul>;
