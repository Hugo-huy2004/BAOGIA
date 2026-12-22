import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, ChevronDown, Heart, Menu, Moon, Sun, UserRound, X } from "lucide-react";
import HugoLogo from "./HugoLogo";
import { FREE_TOOLS } from "../data/freeTools";
import { servicePackages } from "../data/servicePackages";
import { changeAppLanguage } from "../i18n/config";
import { SELECTABLE_LANGUAGES, languageCode } from "../i18n/languages";
import { getMemberSession, isAdminAuthenticated, isMemberAuthenticated } from "../services/api/core/authSession";
import "./navbar.css";

// Thanh điều hướng (22/12/2026): một tấm biển nổi màu đêm, giống nhau ở mọi trang và cả hai giao diện,
// nên không còn phải dò màu nền phía sau. Dây đèn dưới mép sáng dần theo tiến độ đọc.
const COPY = {
  vi: { village: "Làng Hugo", tools: "Tiện ích", projects: "Dự án", toolsNote: "Miễn phí, phi lợi nhuận", all: "Xem tất cả dịch vụ", login: "Đăng nhập", account: "Tài khoản" },
  en: { village: "Hugo village", tools: "Tools", projects: "Projects", toolsNote: "Free, nonprofit", all: "See all services", login: "Sign in", account: "Account" },
  zh: { village: "Hugo 村", tools: "工具", projects: "项目", toolsNote: "免费、非营利", all: "查看全部服务", login: "登录", account: "账户" },
};
const TONES = { "hugo-one": "#22d3c5", "hugo-story": "#a77bff", "hugo-flow-plus": "#ff9a4a" }, SHORT = { vi: "VI", en: "EN", zh: "中" }, BULBS = 24;

/** Đổi sáng/tối: vòng tròn lan ra từ nút (View Transition), hoặc đổi ngay khi máy chọn giảm chuyển động. */
function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = (event) => {
    const next = !dark, box = event.currentTarget.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    try { localStorage.setItem("hugo-theme", next ? "dark" : "light"); } catch { /* chỉ là tiện ích */ }
    const apply = () => { document.documentElement.classList.toggle("dark", next); setDark(next); };
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(); return; }
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(apply).ready.then(() => { document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 700, easing: "cubic-bezier(.16,1,.3,1)", pseudoElement: "::view-transition-new(root)" }); }).catch(() => {});
  };
  return [dark, toggle];
}

function Languages() {
  const { t, i18n } = useTranslation(), current = languageCode(i18n.resolvedLanguage || i18n.language);
  return <div className="nv-lang" role="group" aria-label={t("navbar.chooseLanguage", "Chọn ngôn ngữ")}>{SELECTABLE_LANGUAGES.map(({ code, label }) => <button key={code} type="button" aria-pressed={code === current} aria-label={label} title={label} onClick={() => code !== current && changeAppLanguage(code)}>{SHORT[code] || code.toUpperCase()}</button>)}</div>;
}

export default function Navbar() {
  const { pathname } = useLocation(), { t, i18n } = useTranslation(), lang = (i18n.resolvedLanguage || "vi").slice(0, 2), c = COPY[lang] || COPY.en;
  const [open, setOpen] = useState(""), [hidden, setHidden] = useState(false), [dark, toggleTheme] = useTheme();
  const bar = useRef(null), sheet = useRef(null), leaving = useRef(0);
  const session = getMemberSession(), home = isAdminAuthenticated() ? "/admin" : isMemberAuthenticated() ? "/member" : "/login";

  // Trang cuộn ở #root (mặc định) hoặc ở cửa sổ (html.doc-scroll): nghe cả hai, gộp theo khung hình.
  useEffect(() => {
    const root = document.getElementById("root"); let frame = 0, last = 0;
    const read = () => {
      frame = 0; const own = document.documentElement.classList.contains("doc-scroll"), box = own ? document.documentElement : root, y = own ? window.scrollY : root?.scrollTop || 0, max = (box?.scrollHeight || 0) - (own ? window.innerHeight : root?.clientHeight || 0);
      bar.current?.style.setProperty("--lit", max > 40 ? Math.round((y / max) * BULBS) : 0); if (Math.abs(y - last) > 4) { setHidden(y > last && y > 140); if (y > last) setOpen(""); last = y; }
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    window.addEventListener("scroll", onScroll, { passive: true }); root?.addEventListener("scroll", onScroll, { passive: true }); read();
    return () => { window.removeEventListener("scroll", onScroll); root?.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [pathname]);
  useEffect(() => { setOpen(""); setHidden(false); sheet.current?.close(); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (e.type === "keydown" ? e.key === "Escape" : !bar.current?.contains(e.target)) setOpen(""); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", away); return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", away); };
  }, [open]);

  const active = (path) => (path === "/" ? pathname === "/" : pathname.startsWith(path)) ? { "aria-current": "page" } : {};
  const services = servicePackages.map((p) => <li key={p.id}><Link to={`/services/${p.slug}`} viewTransition style={{ "--tone": TONES[p.id] }} {...active(`/services/${p.slug}`)}><b translate="no">{p.name}</b><span>{t(`servicePkg.items.${p.id}.title`)}</span></Link></li>);
  const tools = FREE_TOOLS.map((p) => <li key={p.id}><a href={p.href} target="_blank" rel="noreferrer" style={{ "--tone": p.color }}><b translate="no">{p.name}<ArrowUpRight size={15} aria-hidden="true" /></b><span>{p.about[lang] || p.about.en}</span></a></li>);
  // Chuột rê vào là mở, rời ra chờ một nhịp mới đóng; bàn phím và chạm dùng nút bấm.
  const hover = (id) => ({ onPointerEnter: (e) => { if (e.pointerType === "mouse") { clearTimeout(leaving.current); setOpen(id); } }, onPointerLeave: (e) => { if (e.pointerType === "mouse") { clearTimeout(leaving.current); leaving.current = setTimeout(() => setOpen(""), 180); } } });
  const group = (id, label, list, foot, on) => <div className="nv-group" {...hover(id)}><button type="button" aria-expanded={open === id} aria-controls={`nv-${id}`} data-on={on || undefined} onClick={(e) => setOpen(open === id && e.detail === 0 ? "" : id)}>{label}<ChevronDown size={15} aria-hidden="true" /></button><div id={`nv-${id}`} className="nv-drop" hidden={open !== id}><ul>{list}</ul>{foot}</div></div>;
  const theme = <button type="button" className="nv-icon" onClick={toggleTheme} aria-label={dark ? t("navbar.lightMode", "Giao diện sáng") : t("navbar.darkMode", "Giao diện tối")}>{dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}</button>;
  const account = <Link className="nv-account" to={home} viewTransition title={session?.displayName}>{session?.avatarUrl ? <img src={session.avatarUrl} alt="" referrerPolicy="no-referrer" /> : <UserRound size={17} aria-hidden="true" />}<span>{session ? c.account : c.login}</span></Link>;

  return (
    <header className="nv" data-hs-nav data-hidden={(hidden && !open) || undefined} onFocusCapture={() => setHidden(false)}>
      <nav ref={bar} className="nv-bar" aria-label={t("navbar.main", "Điều hướng chính")}>
        <Link to="/" viewTransition className="nv-brand" aria-label="Hugo Studio"><HugoLogo className="h-7 w-7" /><span translate="no">Hugo Studio</span></Link>
        <div className="nv-links">
          <Link to="/" viewTransition {...active("/")}>{c.village}</Link>
          {group("services", t("navbar.services", "Dịch vụ"), services, <Link to="/services" viewTransition className="nv-foot">{c.all}</Link>, pathname.startsWith("/services"))}
          {group("tools", c.tools, tools, <p className="nv-foot">{c.toolsNote}</p>)}
          <Link to="/project" viewTransition {...active("/project")}>{c.projects}</Link>
          <Link to="/faq" viewTransition {...active("/faq")}>{t("navbar.faq", "Hỏi đáp")}</Link>
        </div>
        <div className="nv-end"><Languages />{theme}{account}<button type="button" className="nv-icon nv-burger" aria-label={t("navbar.openMenu", "Mở menu")} aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}><Menu size={21} aria-hidden="true" /></button></div>
        <span className="nv-bulbs" aria-hidden="true">{Array.from({ length: BULBS }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>
      </nav>

      {/* <dialog> tự giữ tiêu điểm, tự đóng bằng Esc và khoá phần phía sau. */}
      <dialog ref={sheet} className="nv-sheet" aria-label={t("navbar.mainMenu", "Menu chính")} onClick={(e) => { if (e.target === e.currentTarget || e.target.closest("a")) sheet.current.close(); }}>
        <div className="nv-sheet-in">
          <div className="nv-sheet-top"><Link to="/" className="nv-brand" aria-label="Hugo Studio"><HugoLogo className="h-7 w-7" /><span translate="no">Hugo Studio</span></Link><button type="button" className="nv-icon" aria-label={t("navbar.closeMenu", "Đóng menu")} onClick={() => sheet.current.close()}><X size={21} aria-hidden="true" /></button></div>
          <div className="nv-main"><Link to="/" {...active("/")}>{c.village}</Link><Link to="/project" {...active("/project")}>{c.projects}</Link><Link to="/faq" {...active("/faq")}>{t("navbar.faq", "Hỏi đáp")}</Link></div>
          <h2><Link to="/services">{t("navbar.services", "Dịch vụ")}</Link></h2><ul>{services}</ul>
          <h2>{c.tools}</h2><ul>{tools}</ul>
          <div className="nv-sheet-end"><Languages />{theme}<button type="button" className="nv-icon" aria-label={t("footer.supportServer", "Ủng hộ máy chủ")} onClick={() => { sheet.current.close(); window.dispatchEvent(new CustomEvent("open-donation")); }}><Heart size={19} aria-hidden="true" /></button>{account}</div>
        </div>
      </dialog>
    </header>
  );
}
