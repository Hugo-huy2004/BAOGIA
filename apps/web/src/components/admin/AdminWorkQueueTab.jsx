import { useCallback, useEffect, useState } from "react";
import { adminBrainApi } from "../../services/api/modules/adminBrainApi";
import { notify } from "../../lib/notify";

/**
 * Hàng đợi việc chờ người duyệt — toàn hệ thống.
 *
 * Vì sao màn này tồn tại: hồ sơ 360° chỉ trả lời "người NÀY đang chờ gì", mà
 * admin không ngồi mở từng hồ sơ để dò. Trước đó đơn kháng nghị mở khoá nằm chờ vô thời hạn chỉ vì không màn hình nào liệt kê.
 *
 * Xếp CŨ TRƯỚC và hiện rõ số ngày đã chờ: thứ treo lâu nhất là thứ đáng lo
 * nhất, không phải thứ mới nhất.
 */

const daysWaiting = (iso) => {
  if (!iso) return null;
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return Number.isFinite(days) ? days : null;
};

function Waited({ since }) {
  const days = daysWaiting(since);
  if (days === null) return null;
  const tone = days >= 7 ? "text-rose-500" : days >= 3 ? "text-amber-500" : "text-muted-foreground";
  return (
    <span className={`text-[0.7rem] font-semibold ${tone}`}>
      {days === 0 ? "hôm nay" : `đã chờ ${days} ngày`}
    </span>
  );
}

function Card({ title, subtitle, since, children }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{title}</p>
          {subtitle ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p> : null}
        </div>
        <Waited since={since} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Section({ icon, title, items, empty, children }) {
  return (
    <section>
      <h3 className="mb-3 flex items-center gap-2.5 text-sm font-semibold">
        <span aria-hidden className="material-symbols-outlined grid size-9 place-items-center rounded-full bg-muted text-[20px] text-foreground">
          {icon}
        </span>
        {title}
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{items.length}</span>
      </h3>
      {items.length ? <div className="space-y-3">{children}</div>
        : <p className="text-sm text-muted-foreground">{empty}</p>}
    </section>
  );
}

export default function AdminWorkQueueTab({ onOpenUser }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  // Bộ quét gian lận đã có đủ backend + audit từ lâu nhưng CHƯA TỪNG được nối
  // vào màn hình nào, nên chưa ai bấm lần nào. Nó nằm ở đây vì kết quả quét là
  // một dạng việc chờ người quyết, đúng chỗ của hàng đợi.

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await adminBrainApi.getWorkQueue(100));
    } catch (error) {
      notify.error(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (key, run, question, danger = false) => {
    if (!(await notify.confirm({ title: "Xác nhận", message: question, danger }))) return;
    setBusy(key);
    try {
      await run();
      notify.success("Đã xử lý.");
      await load();
    } catch (error) {
      notify.error(error.message);
    } finally {
      setBusy("");
    }
  };

  if (loading) return <p className="p-6 text-sm text-muted-foreground">Đang gom việc đang chờ…</p>;
  if (!data) return null;

  const { queue, counts, failed } = data;
  const btn = "rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50";
  const solid = `${btn} bg-foreground text-background`;
  const ghost = `${btn} border border-border`;

  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-.02em]">Việc đang chờ duyệt</h2>
          <p className="text-sm text-muted-foreground">
            {counts.total === 0 ? "Không còn việc nào tồn đọng." : `${counts.total} việc đang chờ người quyết.`}
          </p>
        </div>
        <button type="button" onClick={load} className={ghost}>Tải lại</button>
      </div>

      {/* Mảng nào hỏng phải nói ra: danh sách rỗng vì lỗi trông y hệt danh sách
          rỗng vì đã xử lý hết. */}
      {failed?.length ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-semibold">{failed.length} mảng chưa đọc được — danh sách dưới đây CHƯA đầy đủ:</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {failed.map((f) => <li key={f.section}>· {f.section}: {f.error}</li>)}
          </ul>
        </div>
      ) : null}

      <Section icon="gavel" title="Kháng nghị mở khoá" items={queue.appeals}
               empty="Không có đơn kháng nghị nào đang chờ.">
        {queue.appeals.map((appeal) => (
          <Card key={appeal._id} title={appeal.email || "(không rõ email)"}
                subtitle={`Mã vụ ${appeal.caseId || "—"}${appeal.lat ? ` · vị trí ${appeal.lat}, ${appeal.lng}` : ""}`}
                since={appeal.createdAt}>
            {appeal.imageUrl ? (
              <a href={appeal.imageUrl} target="_blank" rel="noreferrer" className={ghost}>Xem ảnh</a>
            ) : null}
            <button type="button" disabled={!appeal.userId || busy === appeal._id} className={solid}
              onClick={() => act(appeal._id,
                () => adminBrainApi.reviewAppeal(appeal.userId, appeal._id, "approve"),
                `Duyệt đơn của ${appeal.email} và GỠ KHOÁ tài khoản?`)}>
              Duyệt và gỡ khoá
            </button>
            <button type="button" disabled={!appeal.userId || busy === appeal._id} className={ghost}
              onClick={() => act(appeal._id,
                () => adminBrainApi.reviewAppeal(appeal.userId, appeal._id, "reject"),
                `Từ chối đơn của ${appeal.email}?`, true)}>
              Từ chối
            </button>
            {appeal.userId ? (
              <button type="button" className={ghost} onClick={() => onOpenUser?.(appeal.userId)}>Mở hồ sơ</button>
            ) : (
              <span className="self-center text-xs text-muted-foreground">Email không còn hồ sơ — không thao tác được</span>
            )}
          </Card>
        ))}
      </Section>

      <Section icon="support_agent" title="Phiếu hỗ trợ đang mở" items={queue.tickets}
               empty="Không có phiếu hỗ trợ nào đang mở.">
        {queue.tickets.map((ticket) => (
          <Card key={ticket._id} title={ticket.subject || "(không có tiêu đề)"}
                subtitle={ticket.email} since={ticket.createdAt}>
            {ticket.userId ? (
              <button type="button" className={ghost} onClick={() => onOpenUser?.(ticket.userId)}>Mở hồ sơ</button>
            ) : null}
          </Card>
        ))}
      </Section>
    </div>
  );
}
