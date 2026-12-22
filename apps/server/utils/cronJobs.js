import cron from 'node-cron';
import Bio from '../models/Bio.js';

export function initCronJobs() {
  // Dọn kháng nghị bảo mật hết hạn và làm nốt các lần xoá tài khoản dở dang.
  // Tài khoản hết hạn chỉ bị khoá, không xoá (04/11/2026).
  cron.schedule('*/15 * * * *', async () => {
    try {
      const { resumePendingDeletions, purgeExpiringSecurityAppeals } = await import('../services/memberAccountLifecycle.js');
      const [result, appealsRemoved] = await Promise.all([
        resumePendingDeletions({ limit: 20 }),
        purgeExpiringSecurityAppeals({ limit: 50 }),
      ]);
      if (appealsRemoved) console.log(`[CRON] Purged ${appealsRemoved} expiring security appeals.`);
      if (result.deleted) console.log(`[CRON] Finished ${result.deleted} pending account deletions.`);
    } catch (error) {
      console.error('[CRON] Account cleanup:', error.message);
    }
  });

  // Bot tự gọi Boss khi có chuyện — MỖI GIỜ (anomalyWatch tự throttle 1h/lần nên
  // chạy dày hơn chỉ tốn DB vô ích; free tier cần nhẹ tải).
  cron.schedule('0 * * * *', async () => {
    try {
      const { runAnomalyWatch } = await import('../services/anomalyWatch.js');
      await runAnomalyWatch();
    } catch (error) {
      console.error('[CRON] Soát bất thường:', error.message);
    }
  });

  // 08:00 giờ Việt Nam (01:00 UTC — Render chạy giờ UTC): một tin tổng kết an
  // ninh mỗi sáng. Thay cho kiểu bắn từng tin theo từng request, vốn biến máy
  // quét dạo thành 10+ thông báo/ngày và khiến tin thật lẫn vào tin rác.
  cron.schedule('0 1 * * *', async () => {
    try {
      const [{ securityDigest }, { sendTelegramAlert }] = await Promise.all([
        import('../services/securityEnforcement.js'),
        import('../services/telegramService.js'),
      ]);
      await sendTelegramAlert(await securityDigest(24));
    } catch (error) {
      console.error('[CRON] Tổng kết an ninh 24h:', error.message);
    }
    // Cùng giờ: bản tin quản trị (services/adminBrief.js) gửi thẳng vào Telegram —
    // admin khỏi phải mở bảng điều khiển để biết hôm nay có việc gì. Ngày không có
    // việc thì chỉ một dòng.
    try {
      const [{ buildAdminBrief }, { sendTelegramAlert }] = await Promise.all([
        import('../services/adminBrief.js'),
        import('../services/telegramService.js'),
      ]);
      const brief = await buildAdminBrief();
      const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const lines = [
        `${brief.status === 'bad' ? '🔴' : brief.status === 'warn' ? '🟡' : '🟢'} <b>${esc(brief.headline)}</b>`,
        ...brief.items.map((i) => `• ${esc(i.text)}`),
        ...(brief.auto.length ? ['', '<i>Hệ thống đã tự lo:</i>', ...brief.auto.map((a) => `• ${esc(a.text)}`)] : []),
      ];
      await sendTelegramAlert(lines.join('\n'));
    } catch (error) {
      console.error('[CRON] Bản tin quản trị:', error.message);
    }
  });

  // Chạy mỗi đêm lúc 00:00
  cron.schedule('0 0 * * *', async () => {
    try {
      console.log('[CRON] Dọn lịch sử hiển thị quá 90 ngày...');
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

      await Bio.updateMany(
        {},
        { $pull: { history: { timestamp: { $lt: ninetyDaysAgo } } } }
      );
      console.log(`[CRON] Đã làm sạch Bio.history cho các tài khoản.`);

      console.log('[CRON] Dọn dẹp hoàn tất.');
    } catch (error) {
      console.error('[CRON] Lỗi khi dọn dẹp lịch sử:', error);
    }
  });

  // Tuần tra Today 8 giờ một lần (00:00, 08:00, 16:00 UTC): AI đọc bài mới/sửa, gỡ bài vi phạm.
  cron.schedule('0 */8 * * *', async () => {
    try {
      const { patrolToday } = await import('../services/todayModerator.js');
      const { checked, removed } = await patrolToday();
      if (checked) console.log(`[CRON] Today patrol: ${checked} bài, gỡ ${removed}.`);
    } catch (err) {
      console.error('[CRON] Today patrol:', err.message);
    }
  });

  // Pre-warming định kỳ mỗi 10 phút cho bản tin Today:
  // Tải trước và giữ ấm cache cho 3 ấn bản chính (vi, en, zh) trên Node.js.
  // Người dùng mở tab Today sẽ luôn nhận dữ liệu tức thì (< 5ms) mà không phải đợi RSS fan-out.
  cron.schedule('*/10 * * * *', async () => {
    try {
      const { studentNewsService } = await import('../services/studentNewsService.js');
      const coreEditions = ['vi', 'en', 'zh'];
      for (const lang of coreEditions) {
        await studentNewsService.getFeed({ language: lang, category: 'all', limit: 30 })
          .catch((err) => console.warn(`[CRON Today Prewarm Warning] ${lang}:`, err.message));
      }
    } catch (err) {
      console.warn('[CRON Today Prewarm Error]:', err.message);
    }
  });
}
