import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart, Menu, Moon, Sun, UserRound, X } from "lucide-react";
import HugoLogo from "./HugoLogo";
import { changeAppLanguage } from "../i18n/config";
import { SELECTABLE_LANGUAGES, languageCode } from "../i18n/languages";
import { getMemberSession, isAdminAuthenticated, isMemberAuthenticated } from "../services/api/core/authSession";
import { christmasOpen } from "../data/season";
import "./navbar.css";

// Mỗi mục là một phần của trang chủ; làng Giáng Sinh chỉ hiện khi đang mùa.
const PLACES = ["web", "seo", "works", "tools", "faq", "contact"];
export const PLACE_NAMES = {
  vi: { web: "Website", works: "Dự án", seo: "SEO & AEO", christmas: "Giáng Sinh", tools: "Tiện ích", faq: "Hỏi đáp", contact: "Liên hệ" },
  en: { web: "Websites", works: "Projects", seo: "SEO & AEO", christmas: "Christmas", tools: "Tools", faq: "Q&A", contact: "Contact" },
  zh: { web: "网站", works: "项目", seo: "SEO & AEO", christmas: "圣诞", tools: "工具", faq: "问答", contact: "联系" },
};
const COPY = { vi: { login: "Đăng nhập", account: "Tài khoản" }, en: { login: "Sign in", account: "Account" }, zh: { login: "登录", account: "账户" } };
const SHORT = { vi: "VI", en: "EN", zh: "中" };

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
  const { pathname, hash } = useLocation(), { t, i18n } = useTranslation(), lang = (i18n.resolvedLanguage || "vi").slice(0, 2), c = COPY[lang] || COPY.en, names = PLACE_NAMES[lang] || PLACE_NAMES.en;
  const [hidden, setHidden] = useState(false), [dark, toggleTheme] = useTheme(), sheet = useRef(null);
  const session = getMemberSession(), home = isAdminAuthenticated() ? "/admin" : isMemberAuthenticated() ? "/member" : "/login";

  // Trang cuộn ở #root (mặc định) hoặc ở cửa sổ (html.doc-scroll): nghe cả hai. Cuộn xuống thì thanh nhường chỗ.
  useEffect(() => {
    const root = document.getElementById("root"); let frame = 0, last = 0;
    const read = () => { frame = 0; const y = document.documentElement.classList.contains("doc-scroll") ? window.scrollY : root?.scrollTop || 0; if (Math.abs(y - last) > 4) { setHidden(y > last && y > 140); last = y; } };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    window.addEventListener("scroll", onScroll, { passive: true }); root?.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); root?.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => { setHidden(false); sheet.current?.close(); }, [pathname, hash]);

  const places = PLACES.map((id) => <Link key={id} to={`/#${id}`}>{names[id]}</Link>).concat(christmasOpen() ? <Link key="christmas" to="/christmas">{names.christmas}</Link> : []);
  const theme = <button type="button" className="nv-icon" onClick={toggleTheme} aria-label={dark ? t("navbar.lightMode", "Giao diện sáng") : t("navbar.darkMode", "Giao diện tối")}>{dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}</button>;
  const account = <Link className="nv-account" to={home} title={session?.displayName}>{session?.avatarUrl ? <img src={session.avatarUrl} alt="" referrerPolicy="no-referrer" /> : <UserRound size={17} aria-hidden="true" />}<span>{session ? c.account : c.login}</span></Link>;
  const brand = <Link to="/" className="nv-brand" aria-label="Hugo Studio"><HugoLogo className="h-7 w-7" /><span translate="no">Hugo Studio</span></Link>;

  return (
    <header className="nv" data-hs-nav data-hidden={hidden || undefined} onFocusCapture={() => setHidden(false)}>
      <nav className="nv-bar" aria-label={t("navbar.main", "Điều hướng chính")}>
        {brand}
        <div className="nv-links">{places}</div>
        <div className="nv-end"><Languages />{theme}{account}</div>
        <button type="button" className="nv-burger" aria-label={t("navbar.openMenu", "Mở menu")} aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}><Menu size={22} aria-hidden="true" /></button>
      </nav>

      {/* <dialog> tự giữ tiêu điểm, tự đóng bằng Esc và khoá phần phía sau. */}
      <dialog ref={sheet} className="nv-sheet" aria-label={t("navbar.mainMenu", "Menu chính")} onClick={(e) => { if (e.target === e.currentTarget || e.target.closest("a")) sheet.current.close(); }}>
        <div className="nv-sheet-in">
          <div className="nv-sheet-top">{brand}<button type="button" className="nv-icon" aria-label={t("navbar.closeMenu", "Đóng menu")} onClick={() => sheet.current.close()}><X size={22} aria-hidden="true" /></button></div>
          <div className="nv-places">{places}</div>
          <div className="nv-sheet-end"><Languages /><span>{theme}<button type="button" className="nv-icon" aria-label={t("footer.supportServer", "Ủng hộ máy chủ")} onClick={() => { sheet.current.close(); window.dispatchEvent(new CustomEvent("open-donation")); }}><Heart size={20} aria-hidden="true" /></button></span>{account}</div>
        </div>
      </dialog>
    </header>
  );
}
