import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, ChevronLeft } from "lucide-react";
import { changeAppLanguage } from "../i18n/config";
import { getStoredAppLanguage, languageCode, SELECTABLE_LANGUAGES } from "../i18n/languages";
import { readConsent, saveConsent } from "../utils/consent";
import { filmDone } from "../mascots/index.js";
import "./welcome.css";

// Lần đầu ghé: chọn ngôn ngữ, rồi chọn cookie. Mở lại từ chân trang bằng sự kiện "hugo:welcome".
const COPY = {
  vi: { title: "Cookie", body: "Trang chỉ cần nhớ ngôn ngữ, giao diện và lần đăng nhập. Cho phép đếm lượt xem và nhận báo lỗi nữa không?", needed: "Chỉ phần cần", all: "Cho phép hết", more: "Chính sách bảo mật", back: "Ngôn ngữ" },
  en: { title: "Cookies", body: "This site only needs to remember your language, theme and sign-in. May it also count visits and receive error reports?", needed: "Only what is needed", all: "Allow all", more: "Privacy policy", back: "Language" },
  zh: { title: "Cookie", body: "本站只需记住语言、外观和登录状态。是否也允许统计访问量并接收错误报告？", needed: "仅必要", all: "全部允许", more: "隐私政策", back: "语言" },
};
const HELLO = { vi: "Xin chào", en: "Hello", zh: "你好" };

export default function Welcome() {
  const { i18n } = useTranslation(), lang = languageCode(i18n.resolvedLanguage || i18n.language), c = COPY[lang] || COPY.en;
  const box = useRef(null), [step, setStep] = useState(null);

  // Phim mở đầu chiếu xong rồi mới hỏi.
  useEffect(() => { let gone = false; filmDone.then(() => { if (!gone && !readConsent()) setStep(getStoredAppLanguage() ? "cookies" : "language"); }); return () => { gone = true; }; }, []);
  useEffect(() => { const open = () => setStep("cookies"); window.addEventListener("hugo:welcome", open); return () => window.removeEventListener("hugo:welcome", open); }, []);
  useEffect(() => { if (step && !box.current?.open) box.current?.showModal(); }, [step]);
  if (!step) return null;

  const pick = async (code) => { await changeAppLanguage(code); setStep("cookies"); };
  const choose = (choice) => { saveConsent(choice); setStep(null); };
  return (
    <dialog ref={box} className="wl" aria-labelledby="wl-title" onClose={() => setStep(null)} data-lg-off>
      {step === "language" ? <>
        <h2 id="wl-title">{HELLO[lang] || HELLO.en}</h2>
        <div className="wl-langs">{SELECTABLE_LANGUAGES.map(({ code, label }) => <button key={code} type="button" lang={code} aria-pressed={code === lang} onClick={() => pick(code)}>{label}{code === lang && <Check size={20} aria-hidden="true" />}</button>)}</div>
      </> : <>
        <button type="button" className="wl-back" onClick={() => setStep("language")}><ChevronLeft size={18} aria-hidden="true" />{c.back}</button>
        <h2 id="wl-title">{c.title}</h2>
        <p>{c.body} <Link to="/privacy" onClick={() => box.current.close()}>{c.more}</Link></p>
        <div className="wl-pair"><button type="button" onClick={() => choose("needed")}>{c.needed}</button><button type="button" onClick={() => choose("all")}>{c.all}</button></div>
      </>}
    </dialog>
  );
}
