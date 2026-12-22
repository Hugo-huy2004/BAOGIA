import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, Search, Snowflake, Sparkles, UserRound } from "lucide-react";
import DocScroll from "../../../components/DocScroll";
import { FREE_TOOLS } from "../../../data/freeTools";
import { christmasOpen } from "../../../data/season";
import { servicePackages } from "../../../data/servicePackages";
import { useHeadMeta } from "../../../hooks/useHeadMeta";
import { useServicesFonts } from "../../../hooks/useServicesFonts";
import { COPY } from "../village/copy";
import { Contact, shotUrl, WORKS } from "../village/parts";
import Toy from "../village/Toy";
import { placeOf } from "../village/world";
import { HOME } from "./copy";
import "./home.css";

const ICONS = [UserRound, Search, Sparkles];
const Mark = ({ n, children }) => <mark data-n={n}>{children}</mark>;

/** Cùng ba sự thật (tên, giờ, địa chỉ), ba cách đọc. Tự đổi lượt tới khi có người chạm. */
function Readers({ h }) {
  const [on, setOn] = useState(0), [auto, setAuto] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches), s = h.shop;
  useEffect(() => { if (!auto) return undefined; const timer = setInterval(() => setOn((n) => (n + 1) % 3), 4200); return () => clearInterval(timer); }, [auto]);
  const views = [
    <div key="p" className="hm-shop"><div className="hm-loaf" aria-hidden="true"><i /><i /><i /></div><b><Mark n="1">{s.name}</Mark></b><p>{s.what}</p><p><Mark n="2">{s.hours}</Mark> <Mark n="3">{s.where}</Mark></p><span className="hm-fake">{s.order}</span></div>,
    <div key="s" className="hm-result"><span className="hm-query"><Search size={16} aria-hidden="true" />{s.ask}</span><small>{s.site}</small><b><Mark n="1">{s.name}</Mark></b><p>{s.what}. <Mark n="2">{s.hours}</Mark>. <Mark n="3">{s.where}</Mark>.</p></div>,
    <div key="a" className="hm-chat"><p>{s.ask}</p><p>{s.answer[0]}<Mark n="1">{s.name}</Mark>{s.answer[1]}<Mark n="3">{s.where}</Mark>{s.answer[2]}{s.what.toLowerCase()}{s.answer[3]}<Mark n="2">{s.hours.toLowerCase()}</Mark>{s.answer[4]}<small>{h.shop.source}: {s.site}</small></p></div>,
  ];
  return <div className="hm-readers" onPointerEnter={() => setAuto(false)} onFocusCapture={() => setAuto(false)}>
    <div className="hm-who" role="group" aria-label={h.switchTo}>{h.readers.map((name, i) => { const Icon = ICONS[i]; return <button key={name} type="button" aria-pressed={i === on} onClick={() => { setAuto(false); setOn(i); }}><Icon size={18} aria-hidden="true" />{name}</button>; })}</div>
    <div className="hm-stage">{views.map((view, i) => <div key={i} className="hm-view" data-on={i === on || undefined} aria-hidden={i !== on}>{view}</div>)}</div>
    <small className="hm-sample">{h.sample}</small>
  </div>;
}
const Answer = ({ id, x }) => <section id={id} className="hm-answer"><div><h2>{x.q}</h2><p className="hm-lede">{x.a}</p></div><dl>{x.list.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl></section>;

/** Trang chủ: dịch vụ làm website. Làng Giáng Sinh là một dải nhỏ theo mùa, có trang riêng /christmas. */
export default function HomePage() {
  const { t, i18n } = useTranslation(), { hash } = useLocation(), lang = (i18n.resolvedLanguage || "vi").slice(0, 2), h = HOME[lang] || HOME.en, c = COPY[lang] || COPY.en;
  const faqs = t("faqPage.faqs", { returnObjects: true });
  useServicesFonts();
  useHeadMeta({ title: h.seoTitle, description: h.meta, canonicalUrl: "https://www.hugowishpax.studio/" });
  useEffect(() => { if (hash.length < 2) return undefined; const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 80); return () => clearTimeout(timer); }, [hash]);
  return (
    <main className="hm">
      <DocScroll />
      {christmasOpen() && <Link className="hm-season" to="/christmas"><Snowflake size={18} aria-hidden="true" /><span>{h.season[0]}</span><b>{h.season[1]}<ArrowRight size={16} aria-hidden="true" /></b></Link>}
      <header className="hm-hero"><div><h1>{h.h1.map((x) => <span key={x}>{x}</span>)}</h1><p className="hm-lede">{h.lede}</p><div className="hm-go"><Link to="/#contact">{h.talk}</Link><Link to="/#web">{h.see}</Link></div></div><Readers h={h} /></header>
      <section id="web"><h2>{h.kinds}</h2><p className="hm-lede">{h.kindsLede}</p><div className="hm-kinds">{servicePackages.map((p) => <article key={p.id} style={{ "--tone": placeOf(p.id).tone }}><p className="hm-name" translate="no">{p.name}</p><h3>{t(`servicePkg.items.${p.id}.title`)}</h3><p>{t(`servicePkg.items.${p.id}.lede`)}</p><Toy id={p.id} c={c} lang={lang} /><Link to={`/web/${p.slug}`} aria-label={`${h.gets}: ${p.name}`}>{h.gets}<ArrowRight size={17} aria-hidden="true" /></Link></article>)}</div></section>
      <Answer id="seo" x={h.seo} /><Answer id="aeo" x={h.aeo} /><p className="hm-honest">{h.honest}</p>
      <section><h2>{h.steps}</h2><ol className="hm-steps">{h.stepList.map(([name, text]) => <li key={name}><b>{name}</b><p>{text}</p></li>)}</ol></section>
      <section id="works"><h2>{h.works}</h2><ul className="hm-works">{WORKS.map((w) => <li key={w.id}><Link to={`/project/${w.id}`}><img src={shotUrl(w)} alt="" loading="lazy" width="480" height="300" /><b translate="no">{w.title}</b><span>{t(`projectsPage.items.${w.id}.tagline`, w.tagline)}</span></Link></li>)}</ul></section>
      <section id="tools"><h2>{h.tools}</h2><ul className="hm-tools">{FREE_TOOLS.map((s) => <li key={s.id}><a href={s.href} target="_blank" rel="noreferrer" style={{ "--tone": s.color }}><b translate="no">{s.name}<ArrowUpRight size={18} aria-hidden="true" /></b><span>{s.about[lang] || s.about.en}</span></a></li>)}</ul></section>
      <section id="faq" className="hm-faq"><h2>{h.faq}</h2><div>{(Array.isArray(faqs) ? faqs : []).map((x) => <details key={x.question}><summary>{x.question}</summary><p>{x.answer}</p></details>)}</div></section>
      <section id="contact" className="hm-contact"><h2>{h.contact}</h2><Contact c={c} lang={lang} /></section>
    </main>
  );
}
