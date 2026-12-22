import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DocScroll from "../../components/DocScroll";
import { findServicePackage, servicePackages } from "../../data/servicePackages";
import { useHeadMeta } from "../../hooks/useHeadMeta";
import { useServicesFonts } from "../../hooks/useServicesFonts";
import { COPY } from "./village/copy";
import Toy from "./village/Toy";
import { placeOf } from "./village/world";
import "./page.css";

/** /web/:slug — một kiểu website: trang có gì. Chỉ giới thiệu: không giá, không đặt, không so sánh. */
export default function WebPage() {
  const { slug } = useParams(), { t, i18n } = useTranslation(), lang = (i18n.resolvedLanguage || "vi").slice(0, 2), c = COPY[lang] || COPY.en;
  const pkg = findServicePackage(slug), base = `servicePkg.items.${pkg?.id}`, includes = pkg ? t(`${base}.includes`, { returnObjects: true }) : [];
  useServicesFonts();
  useHeadMeta(pkg ? { title: t(`${base}.seo.title`), description: t(`${base}.seo.description`) } : {});
  if (!pkg) return <Navigate to="/#web" replace />;
  return (
    <main className="pg" style={{ "--tone": placeOf(pkg.id).tone }}>
      <DocScroll />
      <Link className="pg-back" to="/#web"><ArrowLeft size={18} aria-hidden="true" />{t("servicePkg.back")}</Link>
      <div className="pg-two">
        <header><p className="pg-kicker" translate="no">{pkg.name}</p><h1>{t(`${base}.title`)}</h1><p className="pg-lede">{t(`${base}.lede`)}</p></header>
        <Toy id={pkg.id} c={c} lang={lang} />
      </div>
      <section><h2>{t("servicePkg.gets")}</h2><ul className="pg-list">{includes.map((x) => <li key={x.title}><b>{x.title}</b>{x.body && <p>{x.body}</p>}</li>)}</ul></section>
      <section><h2>{t("servicePkg.more")}</h2><div className="pg-more">{servicePackages.filter((p) => p.id !== pkg.id).map((p) => <Link key={p.id} to={`/web/${p.slug}`} style={{ "--tone": placeOf(p.id).tone }}><b translate="no">{p.name}</b><span>{t(`servicePkg.items.${p.id}.title`)}</span><ArrowRight size={20} aria-hidden="true" /></Link>)}</div></section>
      <p className="pg-note">{t("servicePkg.note")}</p>
    </main>
  );
}
