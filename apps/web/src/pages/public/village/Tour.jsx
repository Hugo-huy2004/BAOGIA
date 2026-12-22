import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import DocScroll from "../../../components/DocScroll";
import { FREE_TOOLS } from "../../../data/freeTools";
import { servicePackages } from "../../../data/servicePackages";
import { Contact, Countdown, FILM, POSTER, Screen, shotUrl, WORKS } from "./parts";
import Toy from "./Toy";
import { placeOf } from "./world";

const tone = (id) => ({ "--tone": placeOf(id)?.tone });

// Bản cuộn: chữ là trang web bình thường, ngôi làng nằm phía sau và camera đi một vòng theo nhịp cuộn.
// Không có WebGL hoặc chọn giảm chuyển động: chữ vẫn đủ, chỉ thiếu cảnh phía sau.
export default function Tour({ c, lang, onPlay }) {
  const { t } = useTranslation(), { hash } = useLocation(), landed = useRef(false), box = useRef(null), canvas = useRef(null), world = useRef(null), [ready, setReady] = useState(false), [screen, setScreen] = useState(null);
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const list = (key) => { const value = t(key, { returnObjects: true }); return Array.isArray(value) ? value : []; };

  useEffect(() => {
    if (calm) return undefined; let dead = false, off = () => {};
    Promise.all([import("./scene"), Promise.race([document.fonts?.load('800 40px "Bricolage Grotesque"'), new Promise((done) => { setTimeout(done, 1500); })]).catch(() => {})]).then(([{ createVillage }]) => {
      if (dead) return; const el = canvas.current, stops = [...box.current.querySelectorAll("section")];
      const v = createVillage(el, { tour: true, phone: window.matchMedia("(max-width: 820px), (pointer: coarse)").matches, film: POSTER, kept: null, stalls: FREE_TOOLS, works: WORKS.map((p) => ({ id: p.id, title: p.title, src: shotUrl(p) })), shops: servicePackages.map((p) => ({ id: p.id, name: p.name, items: [] })), on: { ready: () => setReady(true), near() {}, use() {}, found() {}, bell() {}, win() {}, star() {}, spot() {}, show() {} } });
      world.current = v; if (import.meta.env.DEV) window.__village = v;
      // Vị trí từng đoạn đo một lần, đo lại khi bề ngang đổi: thanh địa chỉ co giãn không làm cảnh giật
      let marks = [], wide = 0, frame = 0; const read = () => { frame = 0; const y = window.scrollY + window.innerHeight * 0.5; let i = marks.findIndex((m) => m > y); if (i < 0) i = marks.length; v.go(i ? i - 1 + (y - marks[i - 1]) / ((marks[i] ?? marks[i - 1] + 1e6) - marks[i - 1]) : 0); };
      const measure = () => { marks = stops.map((q) => q.getBoundingClientRect().top + window.scrollY + q.offsetHeight / 2); read(); }, resize = () => { if (wide === window.innerWidth) return; wide = window.innerWidth; v.size(); measure(); }, scroll = () => { frame ||= requestAnimationFrame(read); };
      resize(); v.state.p = v.state.goal; v.state.cut = true; const watch = new ResizeObserver(measure); watch.observe(box.current); window.addEventListener("scroll", scroll, { passive: true }); window.addEventListener("resize", resize);
      off = () => { cancelAnimationFrame(frame); watch.disconnect(); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", resize); v.free(); world.current = null; setReady(false); };
    }).catch((error) => console.warn("Village scene unavailable, words only", error));
    return () => { dead = true; off(); };
  }, [calm]);
  useEffect(() => { if (ready) world.current?.rest(Boolean(screen)); }, [screen, ready]);

  // /#web, /#faq…: đưa đúng tấm thẻ vào giữa màn. Lần đầu vào thì tới thẳng, đang ở trong trang thì cuộn tới.
  useEffect(() => {
    const el = hash.length > 1 && document.getElementById(hash.slice(1)); if (!el) { landed.current = true; return undefined; }
    const go = () => { (el.firstElementChild || el).scrollIntoView({ block: el.offsetHeight > window.innerHeight * 1.2 ? "center" : "start", behavior: calm || !landed.current ? "auto" : "smooth" }); landed.current = true; };
    const timer = setTimeout(go, landed.current ? 0 : 120); return () => clearTimeout(timer);
  }, [hash, calm]);

  return (
    <div className={`vl is-tour${ready ? " is-ready" : ""}${calm ? " is-still" : ""}`} data-lg-off>
      <DocScroll />
      <div className="vt-stage" aria-hidden="true"><canvas ref={canvas} /></div>
      <div ref={box} className="vt-story">
        <section id="hello" className="vt-hello"><div><h1>{c.hello.split("\n").map((x) => <span key={x}>{x}</span>)}</h1><p>{c.nonprofit}</p>{onPlay && <button type="button" className="vl-go" onClick={onPlay}>{c.play}<ArrowRight size={18} aria-hidden="true" /></button>}</div></section>
        <section><div className="is-short"><h2>{c.show.lit[0]}</h2><p>{c.climb}</p></div></section>
        <section id="works" style={tone("works")}><div><h2>{c.works}</h2><p>{c.values.works[1]}</p>
          <ul className="vt-works">{WORKS.map((w) => <li key={w.id}>{w.embed ? <button type="button" onClick={() => setScreen({ title: w.title, src: w.url })}><img src={shotUrl(w)} alt="" loading="lazy" width="320" height="200" /><b translate="no">{w.title}</b><span>{c.tryIt}</span></button> : <Link to={`/project/${w.id}`}><img src={shotUrl(w)} alt="" loading="lazy" width="320" height="200" /><b translate="no">{w.title}</b><span>{c.view}</span></Link>}</li>)}</ul></div></section>
        {servicePackages.map((pkg, i) => <section key={pkg.id} id={i ? undefined : "web"} style={tone(pkg.id)}><div><p className="vl-sub" translate="no">{pkg.name}</p><h2>{t(`servicePkg.items.${pkg.id}.title`)}</h2><Toy id={pkg.id} c={c} lang={lang} /><Link className="vl-quiet" to={`/web/${pkg.slug}`}>{t("servicePkg.gets")}<ArrowRight size={16} aria-hidden="true" /></Link></div></section>)}
        <section id="film" style={tone("cinema")}><div><h2>{c.film[0]}</h2><p>{c.values.cinema[1]}</p><button type="button" className="vl-go" onClick={() => setScreen({ film: true, title: c.film[0], src: FILM })}><Play size={17} fill="currentColor" aria-hidden="true" />{c.act.film}</button></div></section>
        <section id="tools" style={tone("market")}><div><h2>{c.market}</h2><ul className="vt-tools">{FREE_TOOLS.map((s) => <li key={s.id}><a href={s.href} target="_blank" rel="noreferrer" style={{ "--tone": s.color }}><b translate="no">{s.name}<ArrowUpRight size={16} aria-hidden="true" /></b><span>{s.about[lang] || s.about.en}</span></a></li>)}</ul></div></section>
        <section id="contact"><div><h2>{c.yearLede}</h2><Countdown c={c} /><Contact c={c} lang={lang} /></div></section>
        <div id="faq" className="vt-faq"><div><h2>{c.faq}</h2>{list("faqPage.faqs").map((x) => <details key={x.question}><summary>{x.question}</summary><p>{x.answer}</p></details>)}</div></div>
      </div>
      {screen && <Screen key={screen.src} c={c} {...screen} onClose={() => setScreen(null)} />}
    </div>
  );
}
