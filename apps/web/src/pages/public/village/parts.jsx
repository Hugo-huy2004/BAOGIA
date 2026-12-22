// Những mảnh dùng chung cho hai cách xem ngôi làng: chơi (máy tính) và cuộn (điện thoại, hoặc ai muốn đọc).
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";
import { API_BASE } from "../../../config/apiBase";
import { projects } from "../../../data/projects";
import { EMAIL_CHANNELS, createMailtoUrl } from "../../../../../../packages/shared/emailChannels";

const NEW_YEAR = new Date(2027, 0, 1).getTime();
export const FILM = "https://christmas.hugowishpax.studio/", POSTER = "/village/christmas-letter.webp";
export const shotUrl = (p) => `/project-screenshots/${p.id}/${p.cover || p.shots[0].src}.webp`;
export const WORKS = projects.slice(0, 6);

export function Countdown({ c }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const left = Math.max(0, Math.floor((NEW_YEAR - now) / 1000)); if (!left) return null;
  return <dl className="vl-count">{[Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].map((n, i) => <div key={c.units[i]}><dd>{String(n).padStart(2, "0")}</dd><dt>{c.units[i]}</dt></div>)}</dl>;
}
export const Contact = ({ c, lang, children }) => <><div className="vl-row"><a className="vl-go" href={`${API_BASE}/contact/zalo`} target="_blank" rel="noreferrer">{c.write}<ArrowUpRight size={18} aria-hidden="true" /></a><a className="vl-quiet" href={createMailtoUrl(Object.keys(EMAIL_CHANNELS)[0], { lang })}>{c.mail}</a>{children}</div><p className="vl-note">{c.note}</p></>;

/** Một trang thật mở ngay trong làng: dự án để dùng thử, hoặc phim sau tấm màn. Ngôi làng nghỉ trong lúc đó. */
export function Screen({ c, title, src, film, onClose }) {
  const box = useRef(null), [ready, setReady] = useState(false);
  useEffect(() => { box.current.showModal(); }, []);
  return <dialog ref={box} className={`vl-screen${film ? " is-film" : ""}${ready ? " is-open" : ""}`} aria-label={title} onClose={onClose} data-lg-off>
    <header><b translate="no">{title}</b><a href={src} target="_blank" rel="noreferrer" aria-label={c.newTab} title={c.newTab}><ExternalLink size={19} aria-hidden="true" /></a><button type="button" aria-label={c.close} title={c.close} onClick={() => box.current.close()}><X size={22} aria-hidden="true" /></button></header>
    <div className="vl-frame"><p role="status">{film ? c.film[1] : c.loadingSite}</p><iframe src={src} title={title} allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setReady(true)} />{film && <><i aria-hidden="true" /><i aria-hidden="true" /></>}</div>
  </dialog>;
}
