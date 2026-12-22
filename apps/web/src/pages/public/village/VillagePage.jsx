import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUp, ArrowUpRight, Gift, Volume2, VolumeX } from "lucide-react";
import { API_BASE } from "../../../config/apiBase";
import { projects } from "../../../data/projects";
import { servicePackages } from "../../../data/servicePackages";
import { useHeadMeta } from "../../../hooks/useHeadMeta";
import { useServicesFonts } from "../../../hooks/useServicesFonts";
import { DocScroll } from "../../../components/public/landing/Story";
import { EMAIL_CHANNELS, createMailtoUrl } from "../../../../../../packages/shared/emailChannels";
import { COPY, STALLS } from "./copy";
import { COATS } from "./coats";
import { cardOpen, metres, STOPS } from "./route";
import "./village.css";

// Trang chủ là một ngôi làng Giáng Sinh đi bộ được: cuộn để bước, mỗi cửa hàng
// là một dịch vụ. CHỈ GIỚI THIỆU — không giá, không đặt hàng, không thanh toán.
// Không có WebGL hoặc chọn giảm chuyển động: cùng nội dung, xếp thành trang đọc.
const NEW_YEAR = new Date(2027, 0, 1).getTime();
const shotUrl = (p) => `/project-screenshots/${p.id}/${p.cover || p.shots[0].src}.webp`;
const TOTAL = STOPS.reduce((sum, s) => sum + s.tall, 0);

function Go({ item, children, className }) {
  return item.href ? <a className={className} href={item.href} target="_blank" rel="noreferrer">{children}</a> : <Link className={className} to={item.to}>{children}</Link>;
}
function Countdown({ c }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const left = Math.max(0, Math.floor((NEW_YEAR - now) / 1000));
  if (!left) return null;
  return <dl className="vl-count">{[Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].map((n, i) => <div key={c.units[i]}><dd>{String(n).padStart(2, "0")}</dd><dt>{c.units[i]}</dt></div>)}</dl>;
}

export default function VillagePage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || "vi").slice(0, 2), c = COPY[lang] || COPY.en;
  const [plain, setPlain] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [ready, setReady] = useState(false), [chapter, setChapter] = useState(0), [open, setOpen] = useState(true), [sound, setSound] = useState(false), [coat, setCoat] = useState("red"), [found, setFound] = useState([0, 7]), [pick, setPick] = useState({ stall: "education", work: projects[0].id });
  const root = useRef(null), stage = useRef(null), canvasRef = useRef(null), world = useRef(null), bar = useRef(null);
  const works = useMemo(() => projects.slice(0, 6), []);
  useServicesFonts();
  useHeadMeta({ title: "Hugo Studio — Hugo Wishpax", description: c.meta, canonicalUrl: "https://www.hugowishpax.studio/" });

  const walkTo = (i) => { const el = root.current, top = el.getBoundingClientRect().top + window.scrollY, before = STOPS.slice(0, i).reduce((sum, s) => sum + s.tall, 0); if (plain) document.getElementById(`vl-${STOPS[i].id}`)?.scrollIntoView(); else window.scrollTo({ top: top + (before + (i ? STOPS[i].tall * 0.5 : 0)) * ((el.offsetHeight - window.innerHeight) / TOTAL), behavior: "instant" }); };

  useEffect(() => {
    if (plain) return undefined;
    let dead = false, off = () => {}; const phone = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
    Promise.all([import("./scene"), Promise.race([document.fonts?.load('800 40px "Bricolage Grotesque"'), new Promise((done) => { setTimeout(done, 1500); })]).catch(() => {})]).then(([{ createVillage }]) => {
      if (dead) return;
      const v = createVillage(canvasRef.current, { phone, shops: servicePackages, stalls: STALLS, works: works.map((p) => ({ id: p.id, src: shotUrl(p) })), onPick: (kind, id) => setPick((old) => ({ ...old, [kind]: id })), onGift: (n, all) => setFound([n, all]), onReady: () => setReady(true) });
      world.current = v; if (import.meta.env.DEV) window.__village = v;
      let now = -1, was = null, at = -1, atChapter = -1;
      const scroll = () => { const el = root.current, room = (el.offsetHeight - window.innerHeight) / TOTAL; let p = Math.max(0, Math.min(TOTAL - 0.0001, -el.getBoundingClientRect().top / room)), i = 0; bar.current?.style.setProperty("--p", p / TOTAL); while (p >= STOPS[i].tall) { p -= STOPS[i].tall; i += 1; } p /= STOPS[i].tall; v.go(metres(i, p)); const show = cardOpen(i, p); if (i !== now) { now = i; setChapter(i); } if (show !== was) { was = show; setOpen(show); v.open(show && i > 0, show && i === 0); } if (i === 4 || i === 5) { const k = Math.max(0, Math.min(5, Math.floor(((p - 0.42) / 0.54) * 6))); if (k !== at || i !== atChapter) { at = k; atChapter = i; setPick((old) => (i === 4 ? { ...old, stall: STALLS[k].id } : { ...old, work: (works[k] || works[0]).id })); } } else atChapter = -1; };
      const held = new Set(), aside = () => v.side((held.has("ArrowRight") ? 1 : 0) - (held.has("ArrowLeft") ? 1 : 0));
      const down = (e) => { if (e.target.closest?.("a, button, input, textarea, select, summary, [role=dialog]") && e.key === " ") return; if (e.key === " ") { e.preventDefault(); v.jump(); } if (e.key === "ArrowLeft" || e.key === "ArrowRight") { held.add(e.key); aside(); } if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !e.metaKey) { e.preventDefault(); window.scrollBy({ top: e.key === "ArrowUp" ? -90 : 90, behavior: "instant" }); } }, up = (e) => { held.delete(e.key); aside(); }, blur = () => { held.clear(); aside(); };
      const spot = (e) => { const r = canvasRef.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]; };
      let checked = 0; const move = (e) => { if (e.pointerType !== "mouse") return; const [x, y] = spot(e); v.look(x, y); if (e.timeStamp - checked > 90) { checked = e.timeStamp; stage.current.dataset.aim = e.target === canvasRef.current ? v.hover(x, y) : ""; } };
      const tap = (e) => v.throwAt(...spot(e));
      const el = canvasRef.current; window.addEventListener("scroll", scroll, { passive: true }); window.addEventListener("resize", v.size); window.addEventListener("resize", scroll); window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", blur); window.addEventListener("pointermove", move); el.addEventListener("click", tap); scroll(); v.place(v.state.aim);
      off = () => { window.removeEventListener("scroll", scroll); window.removeEventListener("resize", v.size); window.removeEventListener("resize", scroll); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); window.removeEventListener("pointermove", move); el.removeEventListener("click", tap); v.free(); world.current = null; };
    }).catch((error) => { console.warn("Village scene unavailable, showing the plain page", error); if (!dead) setPlain(true); });
    return () => { dead = true; off(); };
  }, [plain, works]);
  useEffect(() => { world.current?.wear(coat); }, [coat, ready]);
  useEffect(() => { world.current?.sound(sound); }, [sound]);

  const card = (i, className, children) => { const on = plain || (chapter === i && open && ready); return <section key={STOPS[i].id} id={`vl-${STOPS[i].id}`} className={`vl-card ${className}${on ? " is-on" : ""}`} inert={on ? undefined : ""}>{children}</section>; };
  const stall = STALLS.find((s) => s.id === pick.stall), work = works.find((w) => w.id === pick.work) || works[0];
  const lines = (text) => text.split("\n").map((line) => <span key={line}>{line}</span>);
  const items = (id) => { const list = t(`servicePkg.items.${id}.features`, { returnObjects: true }); return Array.isArray(list) ? list : []; };

  return (
    <div ref={root} className={`vl${plain ? " is-plain" : ""}${ready ? " is-ready" : ""}`} style={plain ? undefined : { height: `${(TOTAL + 1) * 100}lvh` }} data-lg-off>
      <DocScroll />
      <div ref={stage} className="vl-stage">
        {!plain && <canvas ref={canvasRef} className="vl-canvas" aria-hidden="true" />}
        {!plain && <div className="vl-load" role="status" aria-hidden={ready}><i aria-hidden="true" /><p>{c.loading}</p></div>}

        {card(0, "vl-hello", <>
          <h1>{lines(c.hello)}</h1><p>{c.lede}</p>
          {!plain && <><div className="vl-coats" role="radiogroup" aria-label={c.coat}>{Object.keys(COATS).map((name) => <button key={name} type="button" role="radio" aria-checked={coat === name} aria-label={c[name]} title={c[name]} style={{ "--a": COATS[name][0], "--b": COATS[name][1] }} onClick={() => setCoat(name)} />)}</div>
            <ul className="vl-keys">{c.keys.map(([key, does]) => <li key={key}><kbd>{key}</kbd>{does}</li>)}</ul><p className="vl-touch">{c.touch}</p></>}
        </>)}
        {servicePackages.map((pkg, i) => card(i + 1, "vl-shop", <>
          <p className="vl-name" translate="no">{pkg.name}</p><h2>{t(`servicePkg.items.${pkg.id}.title`)}</h2><p className="vl-text">{t(`servicePkg.items.${pkg.id}.lede`)}</p>
          <ul className="vl-has">{items(pkg.id).slice(0, 4).map((line) => <li key={line}>{line}</li>)}</ul>
          <Link className="vl-go" to={`/services/${pkg.slug}`}>{c.detail}<ArrowRight size={18} aria-hidden="true" /></Link>
        </>))}
        {card(4, "vl-market", <>
          <h2>{c.market}</h2><p className="vl-text">{c.marketLede}</p>
          {plain ? <ul className="vl-list">{STALLS.map((s) => <li key={s.id}><Go item={s}><b translate="no">{s.name}</b><span>{c.stalls[s.id]}</span></Go></li>)}</ul> : <>
            <div className="vl-tabs">{STALLS.map((s) => <button key={s.id} type="button" aria-pressed={s.id === stall.id} style={{ "--tone": s.color }} translate="no" onClick={() => setPick({ ...pick, stall: s.id })}>{s.name}</button>)}</div>
            <div className="vl-pick" key={stall.id} aria-live="polite"><p>{c.stalls[stall.id]}</p><Go className="vl-go" item={stall}>{c.open} {stall.name}<ArrowUpRight size={18} aria-hidden="true" /></Go></div></>}
        </>)}
        {card(5, "vl-works", <>
          <h2>{c.works}</h2><p className="vl-text">{c.worksLede}</p>
          {plain ? <ul className="vl-list">{works.map((w) => <li key={w.id}><Link to={`/project/${w.id}`}><img src={shotUrl(w)} alt="" loading="lazy" /><b translate="no">{w.title}</b></Link></li>)}</ul> : <>
            <div className="vl-thumbs">{works.map((w) => <button key={w.id} type="button" aria-pressed={w.id === work.id} aria-label={w.title} onClick={() => setPick({ ...pick, work: w.id })}><img src={shotUrl(w)} alt="" loading="lazy" /></button>)}</div>
            <div className="vl-pick" key={work.id} aria-live="polite"><h3 translate="no">{work.title}</h3><p>{t(`projectsPage.items.${work.id}.tagline`, work.tagline)}</p><div className="vl-row"><Link className="vl-go" to={`/project/${work.id}`}>{c.view}<ArrowRight size={18} aria-hidden="true" /></Link>{work.url && <a className="vl-quiet" href={work.url} target="_blank" rel="noreferrer">{c.site}<ArrowUpRight size={16} aria-hidden="true" /></a>}</div></div></>}
          <Link className="vl-all" to="/project">{c.allWorks}</Link>
        </>)}
        {card(6, "vl-year", <>
          <h2>{lines(Date.now() < NEW_YEAR ? c.yearTitle : c.yearNow)}</h2><Countdown c={c} /><p className="vl-text">{c.yearLede}</p>
          <div className="vl-row"><a className="vl-go" href={`${API_BASE}/contact/zalo`} target="_blank" rel="noreferrer">{c.write}<ArrowUpRight size={18} aria-hidden="true" /></a><a className="vl-quiet" href={createMailtoUrl(Object.keys(EMAIL_CHANNELS)[0], { lang })}>{c.mail}</a>{!plain && <button type="button" className="vl-quiet" onClick={() => walkTo(0)}>{c.again}</button>}</div>
          <p className="vl-note">{c.note}</p>
        </>)}

        {!plain && <div className="vl-hud">
          <button type="button" aria-pressed={sound} aria-label={sound ? c.soundOff : c.soundOn} title={sound ? c.soundOff : c.soundOn} onClick={() => setSound(!sound)}>{sound ? <Volume2 size={20} /> : <VolumeX size={20} />}</button>
          <button type="button" className="vl-jump" aria-label={c.jump} title={c.jump} onClick={() => world.current?.jump()}><ArrowUp size={20} /></button>
          <p role="status" aria-label={`${c.gifts}: ${found[0]}/${found[1]}`}><Gift size={18} aria-hidden="true" /><b key={found[0]}>{found[0]}/{found[1]}</b>{found[0] === found[1] && <span>{c.all}</span>}</p>
        </div>}
        {!plain && <nav ref={bar} className="vl-map" aria-label={c.mapLabel}>{STOPS.map((s, i) => <button key={s.id} type="button" aria-current={chapter === i ? "step" : undefined} onClick={() => walkTo(i)}><i aria-hidden="true" /><span>{c.stops[i]}</span></button>)}</nav>}
      </div>
    </div>
  );
}
