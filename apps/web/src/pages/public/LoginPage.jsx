import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Fingerprint, LoaderCircle } from "lucide-react";
import { HugoNoticeToast } from "../../components/shared/HugoNotice";
import { IS_NATIVE, isStandalone } from "../../config/platform";
import { useHeadMeta } from "../../hooks/useHeadMeta";
import { useServicesFonts } from "../../hooks/useServicesFonts";
import { isMemberAuthenticated, loginMember, loginMemberWithGoogle } from "../../services/api/core/authSession";
import { loadGoogleIdentity } from "../../utils/loadGoogleIdentity";
import { nativeGoogleIdToken } from "../../utils/nativeGoogle";
import { getSafeMemberRedirect } from "../../utils/safeRedirect";
import { webauthnHelper } from "../../utils/webauthnHelper";
import "./login.css";

const LAST_EMAIL_KEY = "hugo_last_member_email";
const REASONS = { location_anomaly: "locationAnomaly", support_login_required: "supportLogin" };
const app = IS_NATIVE || isStandalone();

/** Một trang cho cả web, ứng dụng cài trên máy và bản store: Google, thêm vân tay nếu máy này đã bật. */
export default function LoginPage() {
  const { t } = useTranslation(), navigate = useNavigate(), { search } = useLocation();
  const slot = useRef(null), live = useRef(null), [google, setGoogle] = useState("loading"), [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(() => { const key = REASONS[new URLSearchParams(search).get("reason")]; return key ? { key, type: "warning" } : null; });
  const [email] = useState(() => { const last = localStorage.getItem(LAST_EMAIL_KEY); return last && webauthnHelper.isSupported() && webauthnHelper.hasSavedDeviceFlag(last) ? last : ""; });
  useServicesFonts();
  useHeadMeta({ title: `${t("loginPage.title")} | Hugo Studio`, description: t("loginPage.lede"), canonicalUrl: "https://www.hugowishpax.studio/login", robots: "noindex, nofollow, noarchive" });

  const tell = (key, type = "error", text) => setNotice({ key, type, text });
  const enter = (who) => { localStorage.setItem(LAST_EMAIL_KEY, who); navigate(getSafeMemberRedirect(search), { replace: true }); };
  // Máy chủ kiểm tra mã của Google rồi mới cấp phiên; trình duyệt không tự quyết ai là ai
  const withGoogle = async (response) => {
    if (!response?.credential) { tell("noGoogle"); return; }
    setBusy(true);
    try { const { session, error } = await loginMemberWithGoogle(response.credential); if (session) enter(session.email); else tell(error === "network" ? "network" : "noGoogle", "error", error === "network" ? "" : error); }
    catch { tell("noGoogle"); } finally { setBusy(false); }
  };
  live.current = withGoogle;
  const withStoreApp = async () => {
    setBusy(true);
    try { await withGoogle({ credential: await nativeGoogleIdToken() }); }
    catch (error) { if (error?.code === "NO_PLUGIN") tell("oldApp"); else if (!/cancel/i.test(error?.message || "")) tell("noGoogle"); } finally { setBusy(false); }
  };
  const withFinger = async () => {
    setBusy(true);
    try { loginMember(await webauthnHelper.loginWithBiometric(email)); enter(email); }
    catch (error) { if (error?.code === "NO_CREDENTIALS") tell("fingerOff", "warning"); else if (error?.name !== "NotAllowedError") tell("fingerFailed"); } finally { setBusy(false); }
  };

  // Chỉ xét lúc mở trang: đăng nhập xong thì enter() tự chuyển
  useEffect(() => { if (isMemberAuthenticated()) navigate(getSafeMemberRedirect(window.location.search), { replace: true }); }, [navigate]);
  useEffect(() => { if (!notice) return undefined; const timer = setTimeout(() => setNotice(null), 5000); return () => clearTimeout(timer); }, [notice]);
  useEffect(() => {
    if (IS_NATIVE) return undefined; const id = import.meta.env.VITE_GOOGLE_CLIENT_ID; let dead = false; if (!id) { setGoogle("failed"); return undefined; }
    loadGoogleIdentity().then((g) => {
      if (dead || !slot.current) return;
      g.initialize({ client_id: id, callback: (response) => live.current(response), use_fedcm_for_prompt: false });
      g.renderButton(slot.current, { theme: document.documentElement.classList.contains("dark") ? "filled_black" : "outline", size: "large", shape: "pill", text: "continue_with", width: Math.round(Math.min(360, Math.max(240, slot.current.getBoundingClientRect().width))) });
      setGoogle("ready"); if (app) g.prompt?.();
    }).catch(() => { if (!dead) setGoogle("failed"); });
    return () => { dead = true; window.google?.accounts?.id?.cancel?.(); };
  }, []);

  return (
    <main className="si-in" data-lg-off>
      <HugoNoticeToast open={Boolean(notice)} type={notice?.type || "info"} message={notice ? notice.text || t(`loginPage.toast.${notice.key}`) : ""} onClose={() => setNotice(null)} zIndex={260} />
      {!app && <Link className="si-back" to="/"><ArrowLeft size={18} aria-hidden="true" />{t("loginPage.back")}</Link>}
      <div className="si-card" aria-busy={busy}>
        <img src="/favicon/favicon.svg" alt="" width="64" height="64" />
        <h1>{t("loginPage.title")}</h1>
        <p>{t("loginPage.lede")}</p>
        {email && <button type="button" className="si-go" onClick={withFinger} disabled={busy}><Fingerprint size={22} aria-hidden="true" />{t("loginPage.finger")}</button>}
        {IS_NATIVE ? <button type="button" className="si-go is-plain" onClick={withStoreApp} disabled={busy}><GoogleMark />{t("loginPage.google")}</button>
          : google !== "failed" && <div className="si-google"><div ref={slot} />{google === "loading" && <LoaderCircle className="si-spin" size={22} role="status" aria-label={t("loginPage.loading")} />}</div>}
        {google === "failed" && <p className="si-bad" role="alert">{t("loginPage.failed")} <button type="button" onClick={() => window.location.reload()}>{t("loginPage.retry")}</button></p>}
        <small>{t("loginPage.agree")} <Link to="/terms">{t("footer.terms")}</Link>, <Link to="/privacy">{t("footer.privacyPolicy")}</Link>.</small>
      </div>
    </main>
  );
}

// Google yêu cầu có dấu G trên nút "Tiếp tục với Google" tự vẽ
const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.9 24.5c0-1.6-.1-3.2-.4-4.7H24v9h12.9c-.6 3-2.3 5.6-4.9 7.3l7.6 5.9c4.4-4.1 7.3-10.2 7.3-17.5z" />
    <path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3.1-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.3 0 20 0 24s.9 7.7 2.6 10.8l7.8-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.7-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);
