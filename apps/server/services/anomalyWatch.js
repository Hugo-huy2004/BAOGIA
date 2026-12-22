// Bot tự gọi Boss khi có chuyện, thay vì chờ được hỏi.
//
// Bản tổng kết 08:00 là ẢNH CHỤP: nó nói đêm qua thế nào, không nói "ngay lúc
// này đang có chuyện". Tín hiệu dưới đây là thứ mà biết muộn 8 tiếng
// thì đã mất tiền hoặc mất khách.
//
// NGƯỠNG là phỏng đoán ban đầu, cố tình đặt thưa để những tuần đầu không hú
// oan — hú oan vài lần là Boss tắt thông báo, và thế là mất luôn cái chuông.
// Chỉnh bằng biến môi trường, không phải sửa code:
//   ANOMALY_ERROR_BURST (mặc định 10) — số lỗi trong 15 phút
import ErrorLog from '../models/ErrorLog.js';
import { sendTelegramAlert } from './telegramService.js';

const HOUR_MS = 60 * 60 * 1000;
const num = (name, fallback) => Number(process.env[name]) || fallback;

// Một tín hiệu chỉ hú một lần mỗi giờ. Sự cố kéo dài 40 phút mà nhắn 3 lần thì
// lần thứ ba đã là tiếng ồn, và tiếng ồn là thứ giết chết mọi hệ thống cảnh báo.
const lastFired = new Map();
function shouldFire(signal) {
  const now = Date.now();
  if (now - (lastFired.get(signal) || 0) < HOUR_MS) return false;
  lastFired.set(signal, now);
  return true;
}

async function errorSignals() {
  const since = new Date(Date.now() - 15 * 60 * 1000);
  const count = await ErrorLog.countDocuments({ createdAt: { $gte: since }, level: 'error' });
  if (count < num('ANOMALY_ERROR_BURST', 10)) return [];

  const top = await ErrorLog.aggregate([
    { $match: { createdAt: { $gte: since }, level: 'error' } },
    { $group: { _id: '$message', n: { $sum: 1 } } },
    { $sort: { n: -1 } },
    { $limit: 3 },
  ]);
  return [{
    signal: 'error_burst',
    text: `🔥 <b>Lỗi máy chủ dồn dập</b>\n\n<b>${count}</b> lỗi trong 15 phút qua:\n`
      + top.map((r) => `• <b>×${r.n}</b> <code>${String(r._id).slice(0, 100)}</code>`).join('\n'),
  }];
}

// Gọi từ cron mỗi 15 phút. Trả về số tín hiệu đã bắn, để script kiểm chạy được.
export async function runAnomalyWatch({ send = true } = {}) {
  const signals = await errorSignals();
  const fired = signals.filter((s) => shouldFire(s.signal));
  if (send) {
    for (const s of fired) {
      await sendTelegramAlert(`🔔 <b>[BOT CHỦ ĐỘNG BÁO]</b>\n\n${s.text}`).catch(() => {});
    }
  }
  return { checked: signals.length, fired: fired.length, signals: fired.map((s) => s.signal) };
}
