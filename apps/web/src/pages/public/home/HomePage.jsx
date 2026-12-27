import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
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
import Film from "./Film";
import "./home.css";

const Answer = ({ id, x }) => <section id={id} className="hm-answer"><div><h2>{x.q}</h2><p className="hm-lede">{x.a}</p></div><dl>{x.list.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl></section>;

/** Trang chủ: phim cuộn một ngày trong hẻm, rồi tới dịch vụ làm website. Trong mùa, làng Giáng Sinh luôn được mời ngay màn hình đầu, cuối phim và một khoảng lớn liền sau phim; trang riêng ở /christmas. */
export default function HomePage() {
  const { t, i18n } = useTranslation(), { hash } = useLocation(), lang = (i18n.resolvedLanguage || "vi").slice(0, 2), h = HOME[lang] || HOME.en, c = COPY[lang] || COPY.en;
  const faqs = t("faqPage.faqs", { returnObjects: true });
  useServicesFonts();
  useHeadMeta({ title: h.seoTitle, description: h.meta, keywords: h.keywords, canonicalUrl: "https://www.hugowishpax.studio/" });
  useEffect(() => { if (hash.length < 2) return undefined; const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 80); return () => clearTimeout(timer); }, [hash]);
  return (
    <main className="hm">
      <DocScroll />
      <Film key={lang} h={h} />
      {christmasOpen() && <section id="christmas"><Link className="hm-season" to="/christmas"><img src="/og/village.jpg" alt="" loading="lazy" width="1200" height="630" /><div><h2>{h.season[0]}</h2><p>{h.season[2]}</p><b>{h.season[1]}<ArrowRight size={18} aria-hidden="true" /></b></div></Link></section>}
      <section id="web" className="hm-night"><h2>{h.kinds}</h2><p className="hm-lede">{h.kindsLede}</p><div className="hm-kinds">{servicePackages.map((p) => <article key={p.id} style={{ "--tone": placeOf(p.id).tone }}><p className="hm-name" translate="no">{p.name}</p><h3>{t(`servicePkg.items.${p.id}.title`)}</h3><p>{t(`servicePkg.items.${p.id}.lede`)}</p><Toy id={p.id} c={c} lang={lang} /><Link to={`/web/${p.slug}`} aria-label={`${h.gets}: ${p.name}`}>{h.gets}<ArrowRight size={17} aria-hidden="true" /></Link></article>)}</div></section>
      <Answer id="how" x={h.how} />
      <section><h2>{h.steps}</h2><ol className="hm-steps">{h.stepList.map(([name, text]) => <li key={name}><b>{name}</b><p>{text}</p></li>)}</ol></section>
      <section id="works"><h2>{h.works}</h2><ul className="hm-works">{WORKS.map((w) => <li key={w.id}><Link to={`/project/${w.id}`}><img src={shotUrl(w)} alt="" loading="lazy" width="480" height="300" /><b translate="no">{w.title}</b><span>{t(`projectsPage.items.${w.id}.tagline`, w.tagline)}</span></Link></li>)}</ul></section>
      <section id="tools"><h2>{h.tools}</h2><ul className="hm-tools">{FREE_TOOLS.map((s) => <li key={s.id}><a href={s.href} target="_blank" rel="noreferrer" style={{ "--tone": s.color }}><b translate="no">{s.name}<ArrowUpRight size={18} aria-hidden="true" /></b><span>{s.about[lang] || s.about.en}</span></a></li>)}</ul></section>
      <section id="faq" className="hm-faq"><h2>{h.faq}</h2><div>{(Array.isArray(faqs) ? faqs : []).map((x) => <details key={x.question}><summary>{x.question}</summary><p>{x.answer}</p></details>)}</div></section>
      <section id="contact" className="hm-contact"><h2>{h.contact}</h2><Contact c={c} lang={lang} /></section>
    </main>
  );
}
