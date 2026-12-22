import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { notify } from "../../../lib/notify";
import { webauthnHelper } from "../../../utils/webauthnHelper";
import { deviceName } from "../../../../../../packages/shared/deviceName";

// Trung tâm An ninh: một màn cho người dùng THẤY mình được bảo vệ. Nguồn sự
// thật là /api/security/my-status — component chỉ hiển thị, không tự suy đoán
// trạng thái an ninh.
// Cùng cách suy ra base URL như các service khác trong repo (mỗi file tự có
// bản này; không có module chung để import).
const apiUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && envUrl.startsWith("http")) return envUrl;
  if (typeof window !== "undefined") return `${window.location.origin}${envUrl || "/api"}`;
  return "/api";
};

export default function SecurityCenter() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);

  const load = useCallback(() => fetch(`${apiUrl()}/security/my-status`, { credentials: "include" })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then(setData)
    .catch(() => setErr(true)), []);

  useEffect(() => { load(); }, [load]);

  if (err) return <p className="text-[13px] text-muted-foreground">{t("memberPortal.security.loadError", "Không tải được trạng thái an ninh.")}</p>;
  if (!data) return <div className="h-24 animate-pulse rounded-2xl bg-muted/50" />;

  const addPasskey = async () => {
    try {
      await webauthnHelper.registerDevice("", deviceName(navigator.userAgent) || "Passkey");
      notify.success(t("memberPortal.security.passkeyAdded"));
      load();
    } catch (e) {
      if (e?.name !== "NotAllowedError") notify.error(e.message);
    }
  };

  const Wrapper = data.hasPasskey ? "div" : "button";
  return (
    <div className="space-y-4">
      <Wrapper
        {...(data.hasPasskey ? {} : { type: "button", onClick: addPasskey })}
        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left"
      >
        <span className="material-symbols-outlined text-xl text-muted-foreground" aria-hidden="true">fingerprint</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold text-foreground">{t("memberPortal.security.row.passkey")}</span>
          <span className="block text-[13px] text-muted-foreground">
            {t(data.hasPasskey ? "memberPortal.security.rowDesc.passkey" : "memberPortal.security.rowAction.passkey")}
          </span>
        </span>
        <span className={`material-symbols-outlined text-xl ${data.hasPasskey ? "text-emerald-600" : "text-muted-foreground"}`} aria-hidden="true">
          {data.hasPasskey ? "check_circle" : "add_circle"}
        </span>
      </Wrapper>

      <SignedInDevices />
    </div>
  );
}

// Thiết bị đang đăng nhập — như Apple ID: thấy máy lạ thì đăng xuất nó ngay.
// Dữ liệu và thao tác đều là API phiên có sẵn của Better Auth.
function SignedInDevices() {
  const { t, i18n } = useTranslation();
  const [sessions, setSessions] = useState(null);
  const [current, setCurrent] = useState("");

  const load = useCallback(async () => {
    const { memberAuthClient } = await import("../../../lib/authClient");
    const [{ data: list }, { data: me }] = await Promise.all([memberAuthClient.listSessions(), memberAuthClient.getSession()]);
    setCurrent(me?.session?.token || "");
    setSessions((list || []).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
  }, []);

  useEffect(() => { load().catch(() => setSessions([])); }, [load]);

  const revoke = async (token) => {
    const { memberAuthClient } = await import("../../../lib/authClient");
    const { error } = token ? await memberAuthClient.revokeSession({ token }) : await memberAuthClient.revokeOtherSessions();
    if (error) notify.error(t("memberPortal.security.revokeFailed"));
    else notify.success(t("memberPortal.security.revoked"));
    load();
  };

  if (!sessions?.length) return null;
  const others = sessions.filter((s) => s.token !== current);
  return (
    <section className="space-y-2" aria-labelledby="signed-in-devices">
      <h3 id="signed-in-devices" className="px-1 text-[13px] font-bold text-muted-foreground">{t("memberPortal.security.devices")}</h3>
      {sessions.map((s) => (
        <div key={s.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <span className="material-symbols-outlined text-xl text-muted-foreground" aria-hidden="true">{/iPhone|Android/.test(s.userAgent || "") ? "smartphone" : "computer"}</span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-foreground truncate">{deviceName(s.userAgent || "") || t("memberPortal.security.unknownDevice")}</p>
            <p className="text-[12px] text-muted-foreground truncate">
              {s.token === current ? t("memberPortal.security.thisDevice") : new Date(s.updatedAt).toLocaleString(i18n.language)}
            </p>
          </div>
          {s.token !== current && (
            <button type="button" onClick={() => revoke(s.token)} className="min-h-11 px-3 text-[14px] font-semibold text-destructive">
              {t("memberPortal.security.signOut")}
            </button>
          )}
        </div>
      ))}
      {others.length > 1 && (
        <button type="button" onClick={() => revoke("")} className="w-full min-h-11 rounded-2xl border border-border text-[14px] font-semibold text-destructive">
          {t("memberPortal.security.signOutOthers")}
        </button>
      )}
    </section>
  );
}
