import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DocScroll from "../../components/DocScroll";
import TechLogo from "../../components/public/TechLogo";
import { findProject, projects, shotUrl } from "../../data/projects";
import { useHeadMeta } from "../../hooks/useHeadMeta";
import { useServicesFonts } from "../../hooks/useServicesFonts";
import "./page.css";

/** /project/:slug — một dự án. Chữ lấy từ `projectsPage.*`, bản gốc trong data/projects.js là dự phòng. */
export default function ProjectDetailPage() {
  const { slug } = useParams(), { t } = useTranslation(), project = findProject(slug), base = `projectsPage.items.${project?.id}`;
  useServicesFonts();
  useHeadMeta(project ? { title: `${project.title} — ${t("projectsPage.kicker")} · Hugo Studio`, description: t(`${base}.summary`, project.summary) } : {});
  if (!project) return <Navigate to="/#works" replace />;

  const next = projects[(projects.indexOf(project) + 1) % projects.length], shot = (name) => shotUrl(project.id, name);
  const highlights = t(`${base}.highlights`, { returnObjects: true, defaultValue: project.highlights });
  const facts = [["roleLabel", t(`${base}.role`, project.role)], ["periodLabel", project.period.replace("{now}", t("projectsPage.periodNow"))], ["partnerLabel", project.partner]].filter(([, value]) => value);
  return (
    <main className="pg">
      <DocScroll />
      <Link className="pg-back" to="/#works"><ArrowLeft size={18} aria-hidden="true" />{t("projectsPage.backToSource")}</Link>
      <header>
        <p className="pg-kicker">{t(`projectsPage.kinds.${project.kind}`, project.kind)}</p><h1 translate="no">{project.title}</h1><p className="pg-lede">{t(`${base}.summary`, project.summary)}</p>
        <div className="pg-links">{project.url && <a href={project.url} target="_blank" rel="noreferrer">{t("projectsPage.openSite", { label: project.urlLabel })}<ArrowUpRight size={18} aria-hidden="true" /></a>}{project.repo && <a href={project.repo} target="_blank" rel="noreferrer">{t("projectsPage.openRepo")}<ArrowUpRight size={18} aria-hidden="true" /></a>}</div>
      </header>
      <img className="pg-cover" src={shot(project.cover || project.shots[0].src)} alt={project.title} width="1600" height="1000" />
      <dl className="pg-facts">{facts.map(([key, value]) => <div key={key}><dt>{t(`projectsPage.${key}`)}</dt><dd>{value}</dd></div>)}</dl>
      {project.note && <p className="pg-note">{project.note}</p>}
      <section><h2>{t("projectsPage.techTitle")}</h2><ul className="pg-tech">{project.stack.map((name) => <li key={name}><TechLogo name={name} />{name}</li>)}</ul></section>
      <section><h2>{t("projectsPage.shotsTitle")}</h2><ol className={`pg-shots${project.phone ? " is-phone" : ""}`} tabIndex={0}>{project.shots.map((x) => { const text = t(`${base}.shots.${x.src}`, x.caption); return <li key={x.src}><img src={shot(x.src)} alt={text} loading="lazy" /><p>{text}</p></li>; })}</ol></section>
      <section><h2>{t("projectsPage.featuresTitle")}</h2><div className="pg-story">{highlights.map((x, i) => <details key={x.title} open={i === 0}><summary>{x.title}</summary><p>{x.body}</p></details>)}</div></section>
      <div className="pg-more"><Link to={`/project/${next.id}`}><b translate="no">{next.title}</b><span>{t("projectsPage.nextProject")}</span><ArrowRight size={20} aria-hidden="true" /></Link></div>
    </main>
  );
}
