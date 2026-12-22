import { useCallback, useEffect, useState } from "react";
import { API_BASE } from "../../../config/apiBase";

/** Hai tab của app API-m: ứng dụng tự tạo và các liên kết đang mở. Server: apps/server/routes/developerRoutes.js. */
const card = "rounded-3xl border border-border bg-card/70 p-5 shadow-sm";
const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const ghost = `${btn} border border-border text-foreground`;
const main = `${btn} bg-primary text-primary-foreground`;
const field = "mt-1.5 min-h-11 w-full rounded-2xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const muted = "text-sm leading-relaxed text-muted-foreground";
const h2 = "text-lg font-extrabold text-foreground";
const fmt = (d) => (d ? new Date(d).toLocaleDateString("vi-VN") : "chưa có");
const SCOPE = { profile: "tên, ảnh", email: "email", developer: "API key, ứng dụng, liên kết" };

async function call(path, method = "GET", body) {
  const res = await fetch(`${API_BASE}/developer/${path}`, {
    method, credentials: "include", cache: "no-store",
    ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || "Đã có lỗi xảy ra.");
  return data;
}

function useList(path) {
  const [state, setState] = useState({ data: null, error: "" });
  const reload = useCallback(() => call(path).then((data) => setState({ data, error: "" }), (e) => setState({ data: null, error: e.message })), [path]);
  useEffect(() => { reload(); }, [reload]);
  return [state, reload];
}

const Icon = ({ name }) => <span className="material-symbols-outlined" aria-hidden="true">{name}</span>;

function Pending({ error, reload }) {
  if (!error) return <div className="h-40 animate-pulse rounded-3xl bg-muted" aria-busy="true" />;
  return <div className={card}><p role="alert" className="font-semibold text-red-500">{error}</p><button type="button" className={`${ghost} mt-3`} onClick={reload}>Thử lại</button></div>;
}

/** Client ID / secret kèm nút sao chép. */
function Value({ label, value, showToast }) {
  const copy = async () => { try { await navigator.clipboard.writeText(value); showToast?.("Đã sao chép"); } catch { /* clipboard bị chặn */ } };
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-muted p-3">
      <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{label}</p><code className="block break-all font-mono text-[13px] text-foreground">{value}</code></div>
      <button type="button" className="flex size-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-background" onClick={copy} aria-label={`Sao chép ${label}`}><Icon name="content_copy" /></button>
    </div>
  );
}

function AppForm({ app, onDone, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try { onDone(app ? await call(`apps/${app.id}`, "PATCH", body) : await call("apps", "POST", body)); } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <form className={`${card} space-y-4`} onSubmit={submit}>
      <h2 className={h2}>{app ? "Sửa ứng dụng" : "Ứng dụng mới"}</h2>
      <label className="block text-sm font-semibold text-foreground">Tên ứng dụng
        <input className={field} name="name" defaultValue={app?.name} required minLength={2} maxLength={60} autoFocus /></label>
      <label className="block text-sm font-semibold text-foreground">Địa chỉ nhận kết quả đăng nhập
        <textarea className={`${field} font-mono`} name="redirectUris" rows={2} defaultValue={app?.redirectUris.join("\n")} required placeholder="https://example.com/auth/callback" />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">Mỗi dòng một địa chỉ. Dùng https, hoặc http://localhost khi thử trên máy.</span></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-foreground">Trang chủ (nếu có)
          <input className={field} name="homepageUrl" type="url" defaultValue={app?.homepageUrl} placeholder="https://" /></label>
        <label className="block text-sm font-semibold text-foreground">Trang quyền riêng tư (nếu có)
          <input className={field} name="privacyUrl" type="url" defaultValue={app?.privacyUrl} placeholder="https://" /></label>
      </div>
      {!app && (
        <label className="block text-sm font-semibold text-foreground">Loại ứng dụng
          <select className={field} name="clientType" defaultValue="confidential">
            <option value="confidential">Có máy chủ riêng (dùng client secret)</option>
            <option value="public">Chỉ chạy trên trình duyệt hoặc điện thoại (không có secret)</option>
          </select></label>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-red-500">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={main} disabled={busy}>{busy ? "Đang lưu…" : app ? "Lưu" : "Tạo ứng dụng"}</button>
        <button type="button" className={ghost} onClick={onCancel}>Huỷ</button>
      </div>
    </form>
  );
}

export function MyApps({ showToast }) {
  const [{ data, error }, reload] = useList("apps");
  const [editing, setEditing] = useState(null); // "new" | id
  const [secret, setSecret] = useState(null); // { id, value }: chỉ hiện một lần
  const [fail, setFail] = useState("");
  if (!data) return <Pending error={error} reload={reload} />;

  const done = (result) => {
    if (result.clientSecret) setSecret({ id: result.app.id, value: result.clientSecret });
    setEditing(null); reload();
  };
  const act = (question, run) => async () => {
    if (!window.confirm(question)) return;
    setFail("");
    try { await run(); reload(); } catch (e) { setFail(e.message); }
  };

  return (
    <div className="space-y-4 pb-10">
      <section className={card}>
        <h2 className={h2}>Đăng nhập bằng Hugo Studio</h2>
        <p className={`${muted} mt-1`}>Thêm nút đăng nhập vào ứng dụng của bạn qua OAuth 2.0 (PKCE S256). Người dùng chọn cho phép thì ứng dụng nhận tên, ảnh và email.</p>
        {editing !== "new" && data.apps.length < data.max && <button type="button" className={`${main} mt-4`} onClick={() => setEditing("new")}><Icon name="add" /> Tạo ứng dụng</button>}
        {data.apps.length >= data.max && <p className={`${muted} mt-3`}>Đã đủ {data.max} ứng dụng cho một tài khoản.</p>}
      </section>
      {fail && <p role="alert" className="text-sm font-semibold text-red-500">{fail}</p>}
      {editing === "new" && <AppForm onDone={done} onCancel={() => setEditing(null)} />}
      {data.apps.map((app) => (editing === app.id ? <AppForm key={app.id} app={app} onDone={done} onCancel={() => setEditing(null)} /> : (
        <section key={app.id} className={`${card} space-y-3`} aria-label={app.name}>
          <div>
            <h2 className={h2}>{app.name}</h2>
            <p className={muted}>{app.status === "revoked" ? "Đã bị quản trị viên thu hồi" : `Tạo ${fmt(app.createdAt)} · dùng lần cuối: ${fmt(app.lastUsedAt)}`}</p>
          </div>
          <Value label="Client ID" value={app.clientId} showToast={showToast} />
          {secret?.id === app.id && <>
            <Value label="Client secret" value={secret.value} showToast={showToast} />
            <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">Lưu secret ngay: rời trang là không xem lại được.</p>
          </>}
          <ul className="space-y-1 break-all font-mono text-[13px] text-muted-foreground">{app.redirectUris.map((uri) => <li key={uri}>{uri}</li>)}</ul>
          {app.status === "active" && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={ghost} onClick={() => setEditing(app.id)}>Sửa</button>
              {app.clientType === "confidential" && <button type="button" className={ghost} onClick={act("Tạo secret mới? Secret cũ ngừng hoạt động ngay và mọi người dùng phải đăng nhập lại.", async () => setSecret({ id: app.id, value: (await call(`apps/${app.id}/secret`, "POST")).clientSecret }))}>Đổi secret</button>}
              <button type="button" className={`${btn} text-red-500`} onClick={act(`Xoá ứng dụng "${app.name}"? Không ai đăng nhập qua ứng dụng này được nữa.`, () => call(`apps/${app.id}`, "DELETE"))}>Xoá</button>
            </div>
          )}
        </section>
      )))}
      <section className={card}>
        <h2 className={h2}>Bốn địa chỉ cần dùng</h2>
        <dl className="mt-3 space-y-3 text-sm">
          {[["Xin phép", "https://www.hugowishpax.studio/oauth/authorize"], ["Đổi mã lấy token", "https://www.hugowishpax.studio/api/oauth/token"], ["Đọc hồ sơ", "https://www.hugowishpax.studio/api/oauth/userinfo"], ["Mô tả tự động", "https://www.hugowishpax.studio/.well-known/oauth-authorization-server"]].map(([k, v]) => (
            <div key={k}><dt className="font-semibold text-foreground">{k}</dt><dd className="break-all font-mono text-[13px] text-muted-foreground">{v}</dd></div>))}
        </dl>
      </section>
    </div>
  );
}

export function Connections() {
  const [{ data, error }, reload] = useList("connections");
  const [fail, setFail] = useState("");
  if (!data) return <Pending error={error} reload={reload} />;
  const drop = async (row) => {
    if (!window.confirm(`Ngắt "${row.name}"? Ứng dụng này sẽ không đọc được tài khoản nữa.`)) return;
    setFail("");
    try { await call(`connections/${encodeURIComponent(row.clientId)}`, "DELETE"); reload(); } catch (e) { setFail(e.message); }
  };
  return (
    <section className={`${card} mb-10`}>
      <h2 className={h2}>Ứng dụng đang dùng tài khoản này</h2>
      {fail && <p role="alert" className="mt-2 text-sm font-semibold text-red-500">{fail}</p>}
      {data.connections.length === 0 ? <p className={`${muted} mt-2`}>Chưa có ứng dụng nào. Khi đăng nhập nơi khác bằng Hugo Studio, ứng dụng đó sẽ hiện ở đây.</p> : (
        <ul className="mt-2 divide-y divide-border">
          {data.connections.map((row) => (
            <li key={row.clientId} className="flex flex-wrap items-center gap-3 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold text-foreground">{row.name} <span className="text-xs font-semibold text-muted-foreground">{row.verified ? "thuộc Hugo Studio" : "ứng dụng bên ngoài"}</span></p>
                <p className={muted}>Từ {fmt(row.since)} · được xem {row.scopes.map((s) => SCOPE[s] || s).join(", ")}</p>
              </div>
              <button type="button" className={ghost} onClick={() => drop(row)}>Ngắt</button>
            </li>))}
        </ul>)}
    </section>
  );
}
