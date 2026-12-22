import { useEffect, useRef, useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { FREE_TOOLS } from "../../../../data/freeTools";
import { CITY_COPY, SANTA_VOICE } from "./copy";
import { CAST, ERRANDS, folkText, HEARTS, LAND_NAMES } from "./folk";
import { SHOPS } from "./tales.js";
import LINES from "./lines.json";
import { GAMES, gameOf, medalOf, SPOTS } from "./plan";

// Everything the page shows for the Christmas city. Medals, presents and opened doors stay on this computer.
const KEEP = "hugo-village-city", blank = { best: {}, gifts: [], doors: [], look: 0, day: "", full: false, met: [], helped: [] };
const load = () => { try { return { ...blank, ...JSON.parse(localStorage.getItem(KEEP)) }; } catch { return blank; } };
const today = () => new Date().toLocaleDateString("en-CA"), FREE_LOOKS = 6; // ponytail: LOOKS 0..5 open to all, the rest found in presents
const GIFTS = [1, 4, 6, 7]; // which outfit each present holds
const fill = (text, n) => text.replace("{{n}}", n);
export const cityText = (lang) => { const k = CITY_COPY[lang] || CITY_COPY.en, folk = folkText(lang); return { ...k, folk, lands: LAND_NAMES[lang] || LAND_NAMES.en, looks: [...k.looks, folk.look] }; };
let speaking = null;
/** Plays a recorded line, a little faster and higher for small characters. Without a recording (or with the sound off) they babble. */
export function speakLine(world, lang, id, who, sound) {
  speaking?.pause(); speaking = null; const l = CITY_COPY[lang] ? lang : "en", w = world.current; if (!w) return; if (!sound || !LINES[`${l}-${id}`]) { w.city?.talk(who); return; }
  const a = new Audio(`/village/voice/${l}-${id}.mp3`), done = () => { if (speaking === a) speaking = null; world.current?.duck(0); }; speaking = a; a.preservesPitch = false; a.playbackRate = CAST[who]?.[1] || 1; w.duck(1); a.onplaying = () => world.current?.city?.talk(who, (a.duration || 3) / a.playbackRate); a.onended = a.onpause = done; a.play().catch(done);
}
export const hush = () => { speaking?.pause(); speaking = null; };
/** A neighbour: greeting (they remember you), three questions, and perhaps a favour. */
export function Friend({ k, lang, id, thanks, by, city, world, sound, job, onAsk }) {
  const f = k.folk, { save } = city, [say, setSay] = useState(() => { if (thanks) return f.help[thanks][2]; if (job === id) return f.help[id][1]; const won = Object.keys(save.best).filter((g) => medalOf(g, save.best[g])); return save.helped.includes(id) ? f.hi[id][2] : !save.met.includes(id) ? f.hi[id][0] : won.length && Math.random() < 0.5 ? fill(f.won, k.games[won[Math.floor(Math.random() * won.length)]]) : f.hi[id][1]; }), [asked, setAsked] = useState([]), [offer, setOffer] = useState(false), [tale, setTale] = useState(0), can = f.help[id] && !save.helped.includes(id) && !thanks && job !== id;
  useEffect(() => { if (thanks) speakLine(world, lang, `${thanks}-thanks`, by, sound); else if (save.met.includes(id) || job === id) world.current?.city?.talk(id); else speakLine(world, lang, `${id}-hi`, id, sound); city.meet(id); return hush; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ask = (i) => { setAsked((old) => [...old, i]); setOffer(false); setSay(f.asks[id][i][1]); hush(); world.current?.city?.talk(id); }, favour = () => { if (job) { setSay(f.busy); return; } setSay(f.help[id][0]); setOffer(true); speakLine(world, lang, `${id}-ask`, id, sound); };
  return <><div key={say} className="vl-line" aria-live="polite">{say}</div>{thanks && <p className="vl-hearts is-new"><i data-on>♥</i><span>{save.helped.length}/{HEARTS} {f.hearts}</span></p>}
    {offer ? <button type="button" className="vl-go" onClick={() => onAsk(id)}>{f.yes}<ArrowRight size={18} aria-hidden="true" /></button> : can && <button type="button" className="vl-go is-soft" onClick={favour}>{f.favour}</button>}
    {f.story[id] && tale < 3 && <button type="button" className="vl-go is-tale" onClick={() => { hush(); setOffer(false); setSay(f.story[id][tale]); setTale(tale + 1); world.current?.city?.talk(id); }}>{tale ? f.on : f.tell}</button>}
    <ul className="vl-asks">{f.asks[id].map(([q], i) => !asked.includes(i) && <li key={q}><button type="button" onClick={() => ask(i)}>{q}</button></li>)}</ul></>;
}
export const ErrandBar = ({ k, errand, far, onDrop }) => <p className="vl-errand" role="status"><i aria-hidden="true">♥</i><b>{k.folk.help[errand.id][1]}</b>{errand.of > 1 && <em>{errand.done}/{errand.of}</em>}{far > 8 && <small>{fill(k.folk.away, far)}</small>}<button type="button" onClick={onDrop} aria-label={k.folk.drop} title={k.folk.drop}>×</button></p>;
/** What the light boards show between films. */
export const townOf = (lang) => { const k = cityText(lang), tool = { education: ["#2aa7e8", "#14518f"], qr: ["#5a7cf2", "#2a2f8f"], kairo: ["#2fae86", "#125246"] }; return {
  words: { city: k.city, village: k.village, santa: k.santa, games: k.games, boardNote: k.boardNote, folk: folkText(lang), shops: SHOPS[lang] || SHOPS.en, ...(LAND_NAMES[lang] || LAND_NAMES.en) },
  slides: (() => { const site = "hugowishpax.studio", own = (id, tone, deep) => ({ name: k.slides[id][0], line: k.slides[id][1], tone, deep, site, art: id }); return [{ name: "Hugo Studio", line: k.slideSite, tone: "#e5484d", deep: "#7c1f3a", site, art: "drop" }, own("shop", "#ff7a59", "#a8264a"), ...FREE_TOOLS.map((s) => ({ name: s.name, line: s.about[lang] || s.about.en, tone: tool[s.id]?.[0] || s.color, deep: tool[s.id]?.[1] || "#1a2150", site: new URL(s.href).host, art: s.id })), own("story", "#3fa7a0", "#14506a"), own("aeo", "#f2a93b", "#9a3f1c"), own("flow", "#4f8df5", "#2b2f8f"), own("idea", "#a77bff", "#452a8f")]; })(),
  films: ["kairo", "web"].map((x) => `/village/ads/${x}-${lang === "vi" || lang === "zh" ? lang : "en"}.mp4`) }; };

export function useCity() {
  const [save, set] = useState(load), put = (next) => set((old) => { const all = { ...old, ...(typeof next === "function" ? next(old) : next) }; try { localStorage.setItem(KEEP, JSON.stringify(all)); } catch { /* storage blocked: it still plays */ } return all; });
  return { save, stamps: GAMES.filter((g) => medalOf(g.id, save.best[g.id] || 0)).length,
    score(id, n) { put((old) => ({ best: { ...old.best, [id]: Math.max(n, old.best[id] || 0) } })); }, open(d) { put((old) => ({ doors: [...new Set([...old.doors, d])] })); }, wear(i) { put({ look: i }); }, crown() { put({ full: true }); }, meet(id) { put((old) => ({ met: [...new Set([...old.met, id])] })); }, help(id) { put((old) => ({ helped: [...new Set([...old.helped, id])] })); },
    /** One present a day. Returns its number, or -1 when today's is already open. */
    gift() { if (save.day === today()) return -1; const i = GIFTS.findIndex((_, n) => !save.gifts.includes(n)), n = i < 0 ? new Date().getDate() % 4 : i; put({ day: today(), gifts: [...new Set([...save.gifts, n])] }); return n; } };
}
const Medal = ({ n }) => <i className="vl-medal" data-n={n} aria-hidden="true" />;

/** In a game: score, clock, hearts, and one short line about what to press. */
export function Hud({ k, hud, onQuit }) {
  const tip = k.hints[hud.id]?.[hud.tip || 0]; return <div className="vl-hud">
    <div className="vl-hud-top">{hud.score !== undefined && <b>{hud.score}</b>}{hud.lives !== undefined && hud.of < 6 && <span className="vl-lives" aria-label={`${hud.lives}/${hud.of}`}>{Array.from({ length: hud.of }, (_, i) => <i key={i} data-on={i < hud.lives || undefined}>♥</i>)}</span>}{hud.of > 5 && <span className="vl-lives is-sticks" aria-label={`${hud.lives}/${hud.of}`}>{Array.from({ length: hud.of }, (_, i) => <i key={i} data-on={i < hud.lives || undefined} />)}</span>}{hud.left !== null && <span className="vl-clock" data-hot={hud.left < 10 || undefined} role="timer">{Math.ceil(hud.left)}</span>}</div>
    {hud.left !== null && hud.limit && <div className="vl-bar is-time"><i style={{ scale: `${Math.min(1, hud.left / hud.limit)} 1` }} /></div>}
    {hud.bar !== null && hud.bar !== undefined && <div className={`vl-bar${hud.two ? " is-two" : ""}`}><i style={{ scale: `${Math.max(0, Math.min(1, hud.bar))} 1` }} /></div>}
    {hud.near > 0.5 && <p className="vl-danger" style={{ opacity: (hud.near - 0.5) * 2 }}>❄</p>}
    <button type="button" className="vl-quit" onClick={onQuit}>{k.quit}</button>{tip && <p key={tip} className="vl-tip">{tip}</p>}
  </div>;
}
export const FestBar = ({ k, fest }) => <p className="vl-fest" role="status"><b>{k.fest[fest.id][0]}</b><span>{k.fest[fest.id][1]}</span><em>{fest.n}</em><small>{fest.left}s</small></p>;

export function Passport({ k, city, onGo }) {
  return <><p className="vl-text">{k.passportLede}</p><ul className="vl-pass">{GAMES.map((g) => <li key={g.id}><button type="button" style={{ "--tone": g.tone }} onClick={() => onGo(g.id)}><Medal n={medalOf(g.id, city.save.best[g.id] || 0)} /><b>{k.games[g.id]}</b><span>{k.from[g.id]}</span></button></li>)}</ul>
    <div className="vl-row is-spots">{["home", ...SPOTS.map((p) => p.id)].map((id) => <button key={id} type="button" className="vl-quiet" onClick={() => onGo(id)}>{k.spots[id] || k.lands[id]}</button>)}</div><p className="vl-hearts" aria-label={`${city.save.helped.length}/${HEARTS} ${k.folk.hearts}`}>{Object.keys(ERRANDS).map((id) => <i key={id} data-on={city.save.helped.includes(id) || undefined}>♥</i>)}<span>{city.save.helped.length}/{HEARTS} {k.folk.hearts}</span></p></>;
}
export function GameCard({ k, id, city, onPlay }) {
  const best = city.save.best[id] || 0, g = gameOf(id); return <><div className="vl-line"><p>{k.story[id]}</p><p className="vl-rule">{k.rule[id]}</p></div>
    <p className="vl-medals">{g.medal.map((m, i) => <span key={m} data-got={best >= m || undefined}><Medal n={i + 1} />{m}</span>)}</p><button type="button" className="vl-go" onClick={onPlay}>{k.play}<ArrowRight size={18} aria-hidden="true" /></button></>;
}
export function Result({ k, panel, onAgain, onBack }) {
  const n = medalOf(panel.game, panel.score), g = gameOf(panel.game); return <><Medal n={n} /><p className="vl-big">{panel.score}<small>{k.score}</small></p><p className="vl-text">{n ? k.medal[n] : panel.why ? k.why[panel.why] : fill(k.next, g.medal[0])}{panel.fresh && n ? ` · ${k.newBest}` : ""}</p>
    <div className="vl-row"><button type="button" className="vl-go" onClick={onAgain}>{k.again}</button><button type="button" className="vl-quiet" onClick={onBack}>{k.back}</button></div></>;
}
/** Santa answers with the recorded voice; the words are always there too. */
export function Santa({ k, lang, sound, world, onGift }) {
  const [at, setAt] = useState(0), voice = useRef(null);
  useEffect(() => {
    const w = world.current; if (!sound || !SANTA_VOICE.includes(lang)) { w?.city?.talk("santa"); return undefined; }
    const a = new Audio(`/village/voice/santa-${lang}-${at + 1}.mp3`), done = () => w?.duck(0); voice.current = a; w?.duck(1); a.onplaying = () => w?.city?.talk("santa", a.duration || 5); a.onended = done; a.play().catch(done);
    return () => { a.pause(); a.removeAttribute("src"); done(); };
  }, [at, lang, sound, world]);
  return <><div key={at} className="vl-line" aria-live="polite">{k.santaSay[at]}</div>{at === 7 && <button type="button" className="vl-go" onClick={onGift}>{k.giver[3]}</button>}<ul className="vl-asks">{k.santaAsk.map((q, i) => i > 0 && i !== at && <li key={q}><button type="button" onClick={() => setAt(i)}>{q}</button></li>)}</ul></>;
}
export function Calendar({ k, city }) {
  const now = new Date(), last = now.getMonth() === 11 ? now.getDate() : now.getMonth() === 0 && now.getDate() < 7 ? 24 : import.meta.env.DEV ? 24 : 0, [on, setOn] = useState(0);
  return <><div key={on} className="vl-line is-fact" aria-live="polite">{on ? (on <= last ? k.facts[on - 1] : k.notYet) : k.calendar[1]}</div><div className="vl-doors">{Array.from({ length: 24 }, (_, i) => ((i * 7) % 24) + 1).map((d) => <button key={d} type="button" data-open={city.save.doors.includes(d) || undefined} data-on={on === d || undefined} disabled={d > last} onClick={() => { setOn(d); city.open(d); }}>{d}</button>)}</div></>;
}
const TONES = [["#d2303f", "#fff"], ["#1f9a63", "#ffe08a"], ["#7d8ca6", "#d92f45"], ["#7d5a3c", "#4a7fd6"], ["#7cc4f5", "#fff"], ["#e2434f", "#ffd23f"], ["#b9733a", "#fff6e6"], ["#4b3fa8", "#7dffd0"], ["#7a3b8f", "#f3dfae"]];
export function Wardrobe({ k, city, onWear }) {
  const has = (i) => i < FREE_LOOKS || (i === 8 && city.save.helped.length >= HEARTS) || GIFTS.some((g, n) => g === i && city.save.gifts.includes(n)); return <><p className="vl-text">{k.wardrobe[1]}</p><ul className="vl-looks">{k.looks.map((name, i) => <li key={name}><button type="button" disabled={!has(i)} title={has(i) ? undefined : k.locked} aria-pressed={city.save.look === i} onClick={() => { city.wear(i); onWear(i); }}><i style={{ background: `linear-gradient(${TONES[i][1]} 28%, ${TONES[i][0]} 28%)` }}>{!has(i) && <Lock size={15} aria-hidden="true" />}</i>{name}</button></li>)}</ul></>;
}
export function Giver({ k, city, onOpen, onWear }) {
  const [got, setGot] = useState(null); if (got === null) return <><div className="vl-line">{k.giver[2]}</div><button type="button" className="vl-go" onClick={() => { const n = city.gift(); setGot(n); if (n >= 0) onOpen(); }}>{k.giver[3]}</button></>;
  return got < 0 ? <p className="vl-text" role="status">{k.giver[4]}</p> : <><p className="vl-text" role="status">{k.giver[5]}</p><p className="vl-big is-name">{k.looks[GIFTS[got]]}</p><button type="button" className="vl-go" onClick={() => { city.wear(GIFTS[got]); onWear(GIFTS[got]); }}>{k.act.wardrobe}</button></>;
}
