import express from 'express';
import Bio from '../models/Bio.js';
import AdminAuditLog from '../models/AdminAuditLog.js';
import SupportTicket from '../models/SupportTicket.js';
import { buildButlerMemberReport } from '../services/executiveAutonomousEngine.js';
import { sendTelegramAlert, sendTelegramMessage, editTelegramMessage, fetchTelegramFile } from '../services/telegramService.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { JWT_SECRET } from '../utils/secrets.js';
import {
  findCommand, helpScreen,
  stashCommand, takeCommand, inverseCommand, typedConfirmFor,
} from '../services/telegramCommands.js';
import TelegramState from '../models/TelegramState.js';
import crypto from 'crypto';

const router = express.Router();

// Trí nhớ hội thoại của quản gia: 8 lượt gần nhất mỗi khung chat, nằm dưới
// Mongo với TTL 24 giờ. Để trong RAM thì mỗi lần Render restart là quản gia
// quên sạch chuyện đang nói dở giữa chừng — Boss hỏi "còn cái kia thì sao?" và
// nhận về một người lạ.
const MAX_TURNS = 8;
const MEMORY_TTL_MS = 24 * 60 * 60 * 1000;

async function recentTurns(chatId) {
  const doc = await TelegramState.findOne({ key: `memory:${chatId}` }).lean().catch(() => null);
  return doc?.data?.turns || [];
}

async function rememberTurn(chatId, userText, botText) {
  const turns = [
    ...(await recentTurns(chatId)),
    { role: 'user', parts: [{ text: userText }] },
    { role: 'model', parts: [{ text: String(botText).replace(/<[^>]+>/g, '') }] },
  ].slice(-MAX_TURNS * 2);
  await TelegramState.findOneAndUpdate(
    { key: `memory:${chatId}` },
    { $set: { kind: 'memory', data: { turns }, expiresAt: new Date(Date.now() + MEMORY_TTL_MS) } },
    { upsert: true },
  ).catch(() => {});
}

// Ảnh chụp trạng thái trước khi đổi — không có nó thì "Đổi tên" không hoàn tác
// được, vì chẳng ai biết tên cũ là gì.
async function snapshotFor(command) {
  const email = String(command || '').match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0];
  if (!email) return {};
  const bio = await Bio.findOne({ email: email.toLowerCase() }, 'displayName slug').lean();
  return { displayName: bio?.displayName || '', slug: bio?.slug || '' };
}

// Thẻ xác nhận cho Boss thấy MÌNH SẮP ĐỘNG VÀO AI, trước khi bấm. Một câu AI
// hiểu nhầm thì hiện ra ở đây — đúng người hay nhầm người, nhìn là biết.
async function previewTarget(command) {
  const email = String(command || '').match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0];
  if (!email) return '';
  const bio = await Bio.findOne({ email: email.toLowerCase() }, 'displayName status').lean();
  if (!bio) return `\n\n⚠️ <b>Không tìm thấy tài khoản</b> <code>${email}</code> — em sẽ không làm gì cả.`;
  return `\n\n🎯 <b>Đối tượng:</b> ${bio.displayName || 'chưa đặt tên'} (<code>${email}</code>)`
    + `\n   ${bio.status === 'suspended' ? '🔴 tài khoản đang đình chỉ' : '🟢 tài khoản hoạt động'}`;
}

// Chạy một lệnh Boss đã duyệt, rồi mời hoàn tác trong 5 phút.
//
// Nghịch đảo phải tính TRƯỚC khi chạy (tên cũ, slug cũ mất ngay sau lệnh đổi).
// Việc nào không đảo ngược được — gửi thông báo, thu hồi phiên — thì không hiện
// nút: thà không có nút còn hơn có nút bấm vào chẳng trả lại được gì.
// ponytail: hoàn tác gắn ở đường lệnh do AI dịch, vì đó là chỗ có thể hiểu sai
// ý Boss. Lệnh Boss tự gõ là đúng chữ Boss viết, chưa cần tới.
async function runApprovedCommand(chatId, command) {
  const before = await snapshotFor(command);
  await AdminAuditLog.create({
    adminId: 'BOSS_TELEGRAM',
    adminUsername: 'Boss (duyệt lệnh AI)',
    action: 'telegram_ai_command_approved',
    details: { command },
  }).catch(() => {});

  await processTelegramUpdate({ message: { chat: { id: chatId }, text: command } }, { allowAi: false });

  const inverse = inverseCommand(command, before);
  if (!inverse) return;
  const undoId = await stashCommand(inverse, 'undo', 5 * 60 * 1000);
  await sendTelegramMessage(chatId, '↩️ <i>Lỡ tay? Bấm để trả lại như cũ (5 phút).</i>', 'HTML', {
    inline_keyboard: [[{ text: '↩️ Hoàn tác', callback_data: `cb_undo:${undoId}` }]],
  });
}

/**
 * Super-Admin Telegram Remote Control Engine & AI Butler Companion
 * Tiếp nhận lệnh NLU, trò chuyện AI Butler và Callback Query từ Telegram.
 */
export async function processTelegramUpdate(update, { allowAi = true } = {}) {
  if (!update) return;

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const bossChatId = process.env.TELEGRAM_CHAT_ID;

  // Không có chat_id của Boss thì KHÔNG có ai để đối chiếu — trước đây nhánh
  // này lọt xuống dưới và nhận lệnh của bất kỳ ai nhắn cho bot.
  if (!bossChatId) {
    console.warn('⚠️ Bỏ qua lệnh Telegram: chưa đặt TELEGRAM_CHAT_ID nên không xác minh được người gửi.');
    return;
  }

  // ─── 1. XỬ LÝ CALLBACK QUERY (NÚT BẤM TƯƠNG TÁC 1-CLICK) ─────────────────────
  if (update.callback_query) {
    const cb = update.callback_query;
    const chatId = String(cb.message?.chat?.id || '');
    const cbData = String(cb.data || '');
    const callbackQueryId = cb.id;

    if (chatId !== String(bossChatId)) return;

    // Answer callback query so Telegram UI removes spinner
    if (token) {
      fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id: callbackQueryId, text: 'Đã nhận lệnh thực thi!' }),
      }).catch(() => {});
    }

    // Bảng điều khiển bấm nút (k:*). Các cb_* cũ bên dưới vẫn sống: chúng nằm
    // trong những thẻ cảnh báo đã gửi từ trước, bấm lại phải còn tác dụng.
    const { handleConsoleCallback } = await import('../services/telegramConsole.js');
    if (await handleConsoleCallback({ chatId, messageId: cb.message?.message_id, data: cbData })) return;

    if (cbData === 'cb_run_cancel') {
      await editTelegramMessage(chatId, cb.message?.message_id, '✋ <b>Đã huỷ.</b> Em không làm gì cả ạ.');
      return;
    }

    if (cbData.startsWith('cb_run:')) {
      const command = await takeCommand(cbData.replace('cb_run:', ''));
      if (!command) {
        await editTelegramMessage(chatId, cb.message?.message_id, '⌛ <b>Lệnh đã hết hạn hoặc đã chạy rồi.</b> Boss nói lại giúp em ạ.');
        return;
      }
      // Mọi thứ AI đề xuất đều phải qua lại hàng rào một lần nữa ngay trước khi
      // chạy: mã trong callback_data là thứ đến từ ngoài, không tin sẵn được.
      if (!findCommand(command)) {
        await editTelegramMessage(chatId, cb.message?.message_id, '🚫 <b>Lệnh không hợp lệ,</b> em từ chối thực thi ạ.');
        return;
      }

      // Việc đóng cửa cả hệ thống thì một cú bấm nhầm là quá rẻ.
      const phrase = typedConfirmFor(command);
      if (phrase) {
        await TelegramState.findOneAndUpdate(
          { key: `typed:${chatId}` },
          { $set: { kind: 'pending', data: { command, phrase }, expiresAt: new Date(Date.now() + 5 * 60 * 1000) } },
          { upsert: true },
        );
        await editTelegramMessage(chatId, cb.message?.message_id,
          `⚠️ <b>Việc này ảnh hưởng toàn hệ thống.</b>\n\nGõ đúng dòng dưới đây để xác nhận (5 phút):\n<code>${phrase}</code>`);
        return;
      }

      await editTelegramMessage(chatId, cb.message?.message_id, `✅ <b>Boss đã duyệt.</b> Đang chạy:\n<code>${command}</code>`);
      await runApprovedCommand(chatId, command);
      return;
    }

    if (cbData.startsWith('cb_undo:')) {
      const inverse = await takeCommand(cbData.replace('cb_undo:', ''), 'undo');
      if (!inverse) {
        await editTelegramMessage(chatId, cb.message?.message_id, '⌛ <b>Quá hạn hoàn tác</b> (5 phút) hoặc đã hoàn tác rồi ạ.');
        return;
      }
      await editTelegramMessage(chatId, cb.message?.message_id, `↩️ <b>Đang hoàn tác:</b>\n<code>${inverse}</code>`);
      await AdminAuditLog.create({
        adminId: 'BOSS_TELEGRAM',
        adminUsername: 'Boss (hoàn tác)',
        action: 'telegram_command_undo',
        details: { command: inverse },
      }).catch(() => {});
      await processTelegramUpdate(
        { message: { chat: { id: chatId }, text: inverse } },
        { allowAi: false },
      );
      return;
    }

    if (cbData.startsWith('cb_lookup:')) {
      const targetEmail = cbData.replace('cb_lookup:', '');
      const bio = await Bio.findOne({ email: targetEmail });
      if (bio) {
        const rpt = await buildButlerMemberReport(bio);
        await editTelegramMessage(chatId, cb.message?.message_id, rpt.text, rpt.markup);
      }
      return;
    }

    // ─── Xử lý ca khoá do kiểm tra thông tin định kỳ ─────────────────────────
    // Tra email qua sổ kiểm toán: SecurityEvent chỉ lưu bản băm, còn nhét email
    // vào callback_data thì vượt giới hạn 64 byte của Telegram với địa chỉ dài.
    if (cbData.startsWith('cb_id_unlock:') || cbData.startsWith('cb_id_docs:')) {
      const caseId = cbData.split(':')[1];
      const entry = await AdminAuditLog.findOne({ action: 'identity_check_blocked', 'details.caseId': caseId });
      if (!entry) {
        await sendTelegramAlert(`❌ Không tìm thấy ca <code>${caseId}</code>.`);
        return;
      }
      const targetEmail = entry.targetEmail;
      const bio = await Bio.findOne({ email: targetEmail });

      if (cbData.startsWith('cb_id_unlock:')) {
        const { findActiveSecurityBlock, revokeSecurityBlock } = await import('../services/securityEnforcement.js');
        for (const subject of [{ email: targetEmail }, { phone: bio?.phone || '' }]) {
          const blk = subject.phone === '' ? null : await findActiveSecurityBlock(subject);
          if (blk?._id) await revokeSecurityBlock(blk._id);
        }
        if (bio) {
          // Gỡ khoá xong phải xoá luôn ngòi nổ: còn attempts cũ thì lần hỏi kế
          // tiếp chỉ cần sai MỘT lần là khoá lại ngay.
          const IC = await import('../utils/identityCheck.js');
          bio.identityCheck = { ...(bio.identityCheck?.toObject?.() || {}), attempts: 0, failStreak: 0, pendingField: '' };
          IC.scheduleNext(bio, { advance: false });
          await bio.save();
        }
        await AdminAuditLog.create({
          adminId: 'TELEGRAM_BOT_ADMIN',
          adminUsername: 'SuperAdmin_Telegram',
          action: 'identity_check_unblocked',
          targetEmail,
          details: { caseId },
        });
        await sendTelegramAlert(`🔓 <b>Đã gỡ khoá:</b> <code>${targetEmail}</code>\nHẹn kiểm tra lại sau 7 ngày, bộ đếm sai đã xoá.`);
        return;
      }

      // Đòi giấy tờ: gửi thư cho chính thành viên, Boss không phải tự soạn.
      const { sendAdminLetter } = await import('../services/emailService.js');
      const html = `
          <p style="margin-top:0;">Tài khoản <strong>${targetEmail}</strong> đang tạm khoá vì thông tin khai báo không khớp trong đợt kiểm tra định kỳ.</p>
          <p>Để mở khoá, vui lòng trả lời email này kèm:</p>
          <ul>
            <li>Ảnh giấy tờ tuỳ thân có ngày sinh (che số định danh, chỉ để lộ họ tên và ngày sinh);</li>
            <li>Số điện thoại đang dùng, và lý do thông tin trước đó không đúng.</li>
          </ul>
          <p style="color:#475569;font-size:13px;">Mã hồ sơ: <code>${caseId}</code>. Chúng tôi chỉ dùng giấy tờ để đối chiếu và xoá sau khi xác minh xong.</p>`;
      await sendAdminLetter(targetEmail, 'Yêu cầu xác minh thông tin tài khoản Hugo Studio', html, { office: 'An ninh tài khoản' });
      await AdminAuditLog.create({
        adminId: 'TELEGRAM_BOT_ADMIN',
        adminUsername: 'SuperAdmin_Telegram',
        action: 'identity_check_docs_requested',
        targetEmail,
        details: { caseId },
      });
      await sendTelegramAlert(`📄 <b>Đã gửi thư đòi giấy tờ tới:</b> <code>${targetEmail}</code>\nTài khoản vẫn khoá tới khi Boss bấm "Gỡ khoá".`);
      return;
    }

    if (cbData.startsWith('cb_unblock_ip:')) {
      const ref = cbData.replace('cb_unblock_ip:', '');
      const SecurityBlock = (await import('../models/SecurityBlock.js')).default;
      // Thẻ cũ gửi mã băm, thẻ mới gửi Case ID — nhận cả hai để những thẻ đã
      // nằm sẵn trong khung chat vẫn bấm được.
      const filter = ref.startsWith('SEC-') ? { subjectType: 'ip', lastCaseId: ref } : { actorKey: `ip:${ref}` };
      // Gỡ ở tường lửa Cloudflare TRƯỚC khi xoá bản ghi — sau khi xoá là mất
      // luôn edgeIp/edgeRuleId, không còn gì để gỡ ngoài edge.
      const { unblockIpAtEdge } = await import('../services/cloudflareFirewall.js');
      let edgeMsg = '';
      for (const b of await SecurityBlock.find(filter).lean()) {
        if (b.edgeIp || b.edgeRuleId) {
          const r = await unblockIpAtEdge({ ip: b.edgeIp, ruleId: b.edgeRuleId });
          if (r.edge) edgeMsg = '\n🌐 Đã gỡ khỏi tường lửa Cloudflare.';
        }
      }
      const res = await SecurityBlock.deleteMany(filter);
      await sendTelegramAlert(`✅ <b>ĐÃ GIẢI KHÓA IP THÀNH CÔNG!</b>\n📌 Đã gỡ bỏ ${res.deletedCount || 0} bản ghi khóa IP cho Boss.${edgeMsg}`);
      return;
    }

    if (cbData.startsWith('cb_appeal_ok:') || cbData.startsWith('cb_appeal_no:')) {
      const approve = cbData.startsWith('cb_appeal_ok:');
      const id = cbData.replace(/^cb_appeal_(ok|no):/, '');
      const SecurityAppeal = (await import('../models/SecurityAppeal.js')).default;
      const appeal = await SecurityAppeal.findById(id);
      if (!appeal || appeal.status !== 'pending') {
        await sendTelegramAlert('ℹ️ <b>Kháng nghị này đã được xử lý hoặc hết hạn.</b>');
        return;
      }

      if (approve) {
        // Gỡ mọi lệnh khoá đang treo trên email này (và IP/edge kèm theo).
        const SecurityBlock = (await import('../models/SecurityBlock.js')).default;
        const { securityHash } = await import('../services/securityEnforcement.js');
        const { unblockIpAtEdge } = await import('../services/cloudflareFirewall.js');
        const emailKey = `email:${securityHash('email', appeal.email)}`;
        for (const b of await SecurityBlock.find({ actorKey: emailKey }).lean()) {
          if (b.edgeIp || b.edgeRuleId) await unblockIpAtEdge({ ip: b.edgeIp, ruleId: b.edgeRuleId });
        }
        await SecurityBlock.deleteMany({ actorKey: emailKey });
      }

      // Có quyết định là xoá sạch: selfie trên Cloudinary lẫn bản ghi vị trí/IP.
      const { purgeSecurityAppeal } = await import('../services/memberAccountLifecycle.js');
      await purgeSecurityAppeal(appeal).catch((e) => console.error('[appeal purge]', e.message));

      await AdminAuditLog.create({
        adminId: 'BOSS_TELEGRAM',
        adminUsername: 'Boss (xét kháng nghị)',
        action: approve ? 'appeal_approved' : 'appeal_rejected',
        targetEmail: appeal.email,
        details: { caseId: appeal.caseId },
      }).catch(() => {});

      await sendTelegramAlert(approve
        ? `✅ <b>ĐÃ MỞ KHOÁ theo kháng nghị:</b> <code>${appeal.email}</code>`
        : `🚫 <b>ĐÃ TỪ CHỐI kháng nghị:</b> <code>${appeal.email}</code> (tài khoản vẫn khoá)`);
      return;
    }

    if (cbData.startsWith('cb_sec_approve:')) {
      const caseId = cbData.replace('cb_sec_approve:', '');
      const SecurityModeration = (await import('../models/SecurityModeration.js')).default;
      const mod = await SecurityModeration.findOne({ caseId });
      if (!mod) {
        await sendTelegramAlert(`⚠️ <b>Không tìm thấy yêu cầu duyệt:</b> <code>${caseId}</code>`);
        return;
      }
      if (mod.status !== 'pending') {
        await sendTelegramAlert(`ℹ️ <b>Yêu cầu này đã được xử lý từ trước:</b> Trạng thái <code>${mod.status}</code>`);
        return;
      }

      const { applyActorBlock } = await import('../services/securityEnforcement.js');
      // Nút ghi "24h" thì phải khoá đúng 24 giờ, và KHÔNG được đếm vào bậc
      // thang dẫn tới khoá vĩnh viễn — phạt nguội không phải bản án.
      await applyActorBlock({
        ip: mod.ip, email: mod.email, phone: mod.phone,
        caseId: mod.caseId, reasonCode: mod.category,
        durationMs: 24 * 60 * 60 * 1000,
        escalate: false,
      });
      mod.status = 'approved';
      mod.decidedBy = 'Boss_Telegram';
      mod.decidedAt = new Date();
      await mod.save();

      await sendTelegramAlert(`🚫 <b>BOT SECURITY ĐÃ THỰC THI KHÓA 24H!</b>\n📌 Đối tượng: <code>${mod.email || mod.ip}</code>\n⚠️ Lý do: <code>${mod.category} (${mod.ruleId})</code>`);
      return;
    }

    if (cbData.startsWith('cb_today_restore:')) {
      const { restorePost } = await import('../services/todayModerator.js');
      const ok = await restorePost(cbData.replace('cb_today_restore:', ''));
      await sendTelegramAlert(ok ? '↩️ <b>Đã khôi phục bài Today</b> và xoá lỗi khỏi sổ.' : 'ℹ️ Bài này đã được khôi phục hoặc đã bị xoá.');
      return;
    }

    if (cbData.startsWith('cb_sec_dismiss:')) {
      const caseId = cbData.replace('cb_sec_dismiss:', '');
      const SecurityModeration = (await import('../models/SecurityModeration.js')).default;
      const mod = await SecurityModeration.findOne({ caseId });
      if (mod) {
        mod.status = 'dismissed';
        mod.decidedBy = 'Boss_Telegram';
        mod.decidedAt = new Date();
        await mod.save();
      }
      await sendTelegramAlert(`🟢 <b>BOT SECURITY ĐÃ BỎ QUA & CHO PHÉP TRUY CẬP!</b>\n📌 Case ID: <code>${caseId}</code>`);
      return;
    }
  }

  // ─── 2. XỬ LÝ TIN NHẮN VĂN BẢN (NLU COMMANDS) ────────────────────────────────
  if (!update.message) return;

  const { message } = update;
  const chatId = String(message.chat?.id || '');
  const text = String(message.text || '').trim();

  if (chatId !== String(bossChatId)) {
    console.warn(`⚠️ Warning: Unauthorized Telegram command from chat_id: ${chatId}`);
    return;
  }

  // ─── BOSS GỬI ẢNH ──────────────────────────────────────────────────────────
  // Chụp màn hình lỗi rồi hỏi thẳng, không phải gõ lại nội dung lỗi bằng tay.
  if (message.photo?.length) {
    const largest = message.photo[message.photo.length - 1];
    const file = await fetchTelegramFile(largest.file_id);
    if (!file) {
      await sendTelegramMessage(chatId, '📷 <b>Em không tải được ảnh này ạ</b> (quá nặng hoặc Telegram từ chối).');
      return;
    }
    const { generateRaw } = await import('../services/aiGateway.js');
    const answer = await generateRaw({
      systemInstruction: { parts: [{ text: 'Bạn là Quản Gia AI của Hugo Studio. Boss gửi một ảnh. Đọc kỹ rồi trả lời ngắn gọn, đúng trọng tâm, bằng tiếng Việt, định dạng HTML Telegram (<b>, <code>). Nếu là ảnh chụp lỗi thì chỉ ra nguyên nhân khả dĩ và việc nên làm tiếp.' }] },
      contents: [{
        role: 'user',
        parts: [
          { inline_data: { mime_type: file.mime, data: file.base64 } },
          { text: String(message.caption || 'Boss gửi ảnh này, em xem giúp.').slice(0, 1000) },
        ],
      }],
      generationConfig: { temperature: 0.4 },
    });
    await sendTelegramMessage(chatId, answer || '🤖 Dạ thưa Boss, em chưa đọc được ảnh này (AI đang quá tải). Boss thử lại sau ít phút ạ.');
    return;
  }

  if (!text) return;
  const lowerText = text.toLowerCase();

  const CONSOLE = await import('../services/telegramConsole.js');

  // Boss vừa gõ vào ô nhập của một nút đã bấm — chữ này là CÂU TRẢ LỜI, không
  // phải lệnh mới, nên chặn trước khi nó rơi xuống bộ lệnh gõ tay và AI.
  if (await CONSOLE.handlePendingInput(chatId, text)) return;

  // Boss đang được yêu cầu gõ lại một câu để xác nhận việc ảnh hưởng toàn hệ
  // thống — chữ này là CÂU XÁC NHẬN, không phải lệnh mới.
  const typed = await TelegramState.findOneAndDelete({ key: `typed:${chatId}` }).lean().catch(() => null);
  if (typed) {
    if (text.trim().toUpperCase() !== String(typed.data?.phrase || '').toUpperCase()) {
      await sendTelegramMessage(chatId, '✋ <b>Gõ không khớp — em đã huỷ,</b> không làm gì cả ạ.');
      return;
    }
    await sendTelegramMessage(chatId, `✅ <b>Xác nhận đúng.</b> Đang chạy:\n<code>${typed.data.command}</code>`);
    await runApprovedCommand(chatId, typed.data.command);
    return;
  }

  // ─── MÀN HÌNH CHÍNH ──────────────────────────────────────────────────────────
  if (['/start', 'start', 'menu', '/menu', 'bảng điều khiển', 'bang dieu khien'].includes(lowerText)) {
    const screen = await CONSOLE.homeScreen();
    await sendTelegramMessage(chatId, screen.text, 'HTML', screen.markup);
    return;
  }

  // ─── THỰC THI QUA BỘ NÃO EXECUTIVE AUTONOMOUS ENGINE ĐỒNG BỘ ─────────────────
  const { executeAutonomousCommand } = await import('../services/executiveAutonomousEngine.js');
  const execResult = await executeAutonomousCommand(text, {
    adminUsername: 'SuperAdmin_Telegram',
    source: 'telegram'
  });

  if (execResult && execResult.reply) {
    await sendTelegramMessage(chatId, execResult.reply, 'HTML', execResult.markup);
    return;
  }

  // ─── LỆNH: ĐĂNG XUẤT CƯỠNG CHẾ ─────────────────────────────────────────────
  // Thành viên đăng nhập bằng Google/WebAuthn nên KHÔNG có mật khẩu để reset —
  // lệnh "reset mật khẩu" cũ chỉ bịa ra một chuỗi ngẫu nhiên rồi báo "thành
  // công". Hành động cứu hộ thật là thu hồi phiên, y hệt nút trong Dashboard.
  const logoutRegex = /(đăng xuất|dang xuat|logout|thu hồi phiên|thu hoi phien|reset mật khẩu|reset mat khau|reset pass)\s+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
  const logoutMatch = text.match(logoutRegex);
  if (logoutMatch) {
    const targetEmail = logoutMatch[2].trim().toLowerCase();
    const askedForPassword = /reset/i.test(logoutMatch[1]);
    const bio = await Bio.findOne({ email: targetEmail });

    if (!bio) {
      await sendTelegramAlert(`❌ <b>Không tìm thấy thành viên:</b> <code>${targetEmail}</code>`);
      return;
    }

    const { revokeMemberSession } = await import('../utils/memberSession.js');
    await revokeMemberSession(bio, 'Boss (qua Telegram)');

    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: 'telegram_revoke_session',
      targetEmail: bio.email,
      details: { command: text },
    });

    const replyHtml = `
🚪 <b>ĐÃ THU HỒI PHIÊN ĐĂNG NHẬP!</b>

👤 <b>Thành viên:</b> <code>${bio.email}</code> (${bio.displayName})
🛡️ <b>Hiệu lực:</b> thiết bị tin cậy đã bị xoá, lần vào sau phải xác thực lại.
${askedForPassword ? '\nℹ️ <i>Tài khoản thành viên đăng nhập bằng Google/WebAuthn nên không có mật khẩu để reset — thu hồi phiên là cách cứu hộ tương đương.</i>' : ''}
    `.trim();

    await sendTelegramAlert(replyHtml);
    return;
  }

  // ─── LỆNH: BẬT / TẮT BẢO TRÌ HỆ THỐNG ───────────────────────────────────────
  if (lowerText === 'bật bảo trì' || lowerText === 'bat bao tri' || lowerText === 'enable maintenance') {
    global.IS_SYSTEM_MAINTENANCE = true;
    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: 'enable_maintenance_mode',
    });
    await sendTelegramAlert('🚨 <b>CHẾ ĐỘ BẢO TRÌ HỆ THỐNG ĐÃ ĐƯỢC BẬT!</b>\nToàn bộ truy cập thành viên sẽ hiển thị màn hình bảo trì.');
    return;
  }

  if (lowerText === 'tắt bảo trì' || lowerText === 'tat bao tri' || lowerText === 'disable maintenance') {
    global.IS_SYSTEM_MAINTENANCE = false;
    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: 'disable_maintenance_mode',
    });
    await sendTelegramAlert('✅ <b>CHẾ ĐỘ BẢO TRÌ HỆ THỐNG ĐÃ ĐƯỢC TẮT!</b>\nHệ thống đã trở lại hoạt động bình thường.');
    return;
  }

  // ─── LỆNH: XEM AUDIT LOG QUẢN TRỊ ──────────────────────────────────────────
  if (lowerText === 'nhật ký' || lowerText === 'nhat ky' || lowerText === 'audit log') {
    const logs = await AdminAuditLog.find().sort({ createdAt: -1 }).limit(5);
    if (!logs.length) {
      await sendTelegramAlert('📋 <b>Chưa có nhật ký hoạt động nào gần đây.</b>');
      return;
    }

    let logText = `📋 <b>TOP 5 NHẬT KÝ QUẢN TRỊ GẦN NHẤT:</b>\n\n`;
    logs.forEach((l, idx) => {
      const timeStr = new Date(l.createdAt).toLocaleTimeString('vi-VN');
      logText += `${idx + 1}. <b>${l.action}</b> (${l.targetEmail || 'System'})\n   <i>Bởi: ${l.adminUsername} lúc ${timeStr}</i>\n`;
    });

    await sendTelegramAlert(logText);
    return;
  }

  // ─── LỆNH 2: ĐỔI TÊN THÀNH VIÊN ──────────────────────────────────────────────
  const renameRegex = /(đổi tên|doi ten|change name)\s+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s+(?:thành|thanh|to|=|:)?\s*(.+)/i;
  const renameMatch = text.match(renameRegex);
  if (renameMatch) {
    const targetEmail = renameMatch[2].trim().toLowerCase();
    const newName = renameMatch[3].trim();
    const bio = await Bio.findOne({ email: targetEmail });
    if (!bio) {
      await sendTelegramAlert(`❌ <b>Không tìm thấy thành viên:</b> <code>${targetEmail}</code>`);
      return;
    }
    const oldName = bio.displayName;
    bio.displayName = newName;
    await bio.save();

    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: 'telegram_rename_user',
      targetEmail: bio.email,
      details: { oldName, newName },
    });

    await sendTelegramAlert(`✏️ <b>ĐÃ ĐỔI TÊN THÀNH VIÊN!</b>\n📧 Email: <code>${bio.email}</code>\n👤 Tên cũ: <i>${oldName || 'Chưa đặt'}</i>\n✨ Tên mới: <b>${newName}</b>`);
    return;
  }

  // ─── LỆNH 3: ĐỔI SLUG BIO ───────────────────────────────────────────────────
  const reslugRegex = /(đổi slug|doi slug|change slug)\s+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s+(?:thành|thanh|to|=|:)?\s*([a-zA-Z0-9_-]+)/i;
  const reslugMatch = text.match(reslugRegex);
  if (reslugMatch) {
    const targetEmail = reslugMatch[2].trim().toLowerCase();
    const newSlug = reslugMatch[3].trim().toLowerCase();
    const bio = await Bio.findOne({ email: targetEmail });
    if (!bio) {
      await sendTelegramAlert(`❌ <b>Không tìm thấy thành viên:</b> <code>${targetEmail}</code>`);
      return;
    }
    const existing = await Bio.findOne({ slug: newSlug, email: { $ne: targetEmail } });
    if (existing) {
      await sendTelegramAlert(`⚠️ <b>Slug <code>${newSlug}</code> đã được sử dụng bởi tài khoản khác!</b>`);
      return;
    }
    const oldSlug = bio.slug;
    bio.slug = newSlug;
    await bio.save();

    const { slugIndex } = await import('../services/slugIndex.js');
    slugIndex.deleteSlug(oldSlug);
    slugIndex.addSlug(newSlug);

    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: 'telegram_reslug_user',
      targetEmail: bio.email,
      details: { oldSlug, newSlug },
    });

    await sendTelegramAlert(`🔗 <b>ĐÃ ĐỔI SLUG BIO THÀNH CÔNG!</b>\n📧 Email: <code>${bio.email}</code>\n📌 Slug cũ: <code>/bio/${oldSlug || 'none'}</code>\n✨ Slug mới: <b>/bio/${newSlug}</b>`);
    return;
  }

  // ─── LỆNH 5: GỬI THÔNG BÁO CÁ NHÂN (IN-APP NOTIFICATION) ──────────────────────
  const notifyRegex = /(gửi thông báo|gui thong bao|thông báo|thong bao|notify)\s+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s+(?:nội dung|noi dung|content|=|:)?\s*(.+)/i;
  const notifyMatch = text.match(notifyRegex);
  if (notifyMatch) {
    const targetEmail = notifyMatch[2].trim().toLowerCase();
    const noteContent = notifyMatch[3].trim();
    const bio = await Bio.findOne({ email: targetEmail });
    if (!bio) {
      await sendTelegramAlert(`❌ <b>Không tìm thấy thành viên:</b> <code>${targetEmail}</code>`);
      return;
    }

    const InAppNotification = (await import('../models/InAppNotification.js')).default;
    await InAppNotification.create({
      email: bio.email,
      title: '📢 Thông báo từ Quản Trị Viên',
      message: noteContent,
      icon: 'campaign',
      direction: 'none',
    });

    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: 'telegram_send_notification',
      targetEmail: bio.email,
      details: { noteContent },
    });

    await sendTelegramAlert(`📩 <b>ĐÃ GỬI THÔNG BÁO VÀO ỨNG DỤNG!</b>\n📧 Gửi tới: <code>${bio.email}</code>\n📝 Nội dung: <i>"${noteContent}"</i>`);
    return;
  }

  // ─── LỆNH 6: KHÓA / MỞ KHÓA TÀI KHOẢN TOÀN PHẦN ─────────────────────────────
  const accLockRegex = /(khóa tài khoản|khoa tai khoan|mở tài khoản|mo tai khoan)\s+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i;
  const accLockMatch = text.match(accLockRegex);
  if (accLockMatch) {
    const cmd = accLockMatch[1].toLowerCase();
    const targetEmail = accLockMatch[2].trim().toLowerCase();
    const shouldSuspend = cmd.includes('khóa') || cmd.includes('khoa');
    const bio = await Bio.findOne({ email: targetEmail });
    if (!bio) {
      await sendTelegramAlert(`❌ <b>Không tìm thấy thành viên:</b> <code>${targetEmail}</code>`);
      return;
    }
    bio.status = shouldSuspend ? 'suspended' : 'active';
    await bio.save();

    if (shouldSuspend) {
      const { revokeMemberSession } = await import('../utils/memberSession.js');
      await revokeMemberSession(bio, 'Boss khóa tài khoản qua Telegram');
    }

    await AdminAuditLog.create({
      adminId: 'TELEGRAM_BOT_ADMIN',
      adminUsername: 'SuperAdmin_Telegram',
      action: shouldSuspend ? 'telegram_suspend_account' : 'telegram_activate_account',
      targetEmail: bio.email,
    });

    await sendTelegramAlert(`🛡️ <b>ĐÃ CẬP NHẬT TRẠNG THÁI TÀI KHOẢN!</b>\n📧 Email: <code>${bio.email}</code>\n📌 Trạng thái: ${shouldSuspend ? '🔴 <b>TẠM ĐÌNH CHỈ (SUSPENDED)</b>' : '🟢 <b>HOẠT ĐỘNG (ACTIVE)</b>'}`);
    return;
  }

  // ─── LỆNH 3: BÁO CÁO / BRIEFING ──────────────────────────────────────────────
  // ─── LỆNH: TRỢ GIÚP ─────────────────────────────────────────────────────────
  if (findCommand(text)?.id === 'help') {
    await sendTelegramMessage(chatId, helpScreen());
    return;
  }

  // ─── LỆNH: CHẶN / BỎ CHẶN QUỐC GIA · ASN ────────────────────────────────────
  const geoCmd = findCommand(text)?.id;
  if (geoCmd === 'geoblock' || geoCmd === 'geounblock') {
    const m = text.match(/(quốc gia|quoc gia|country|asn)\s+(\S+)/i);
    const target = /asn/i.test(m?.[1] || '') ? 'asn' : 'country';
    const value = m?.[2] || '';
    const { blockScopeAtEdge, unblockScopeAtEdge, edgeFirewallEnabled } = await import('../services/cloudflareFirewall.js');
    if (!edgeFirewallEnabled()) {
      await sendTelegramMessage(chatId, '⚠️ <b>Chưa bật được tường lửa Cloudflare.</b>\nCần cấp token CLOUDFLARE_API_TOKEN quyền <i>Zone → Firewall Services → Edit</i> thì lệnh này mới chạy.');
      return;
    }
    const r = geoCmd === 'geoblock'
      ? await blockScopeAtEdge({ target, value, note: 'Boss geo-block qua Telegram' })
      : await unblockScopeAtEdge({ target, value });
    await sendTelegramMessage(chatId, r.edge
      ? `✅ <b>${geoCmd === 'geoblock' ? 'Đã chặn' : 'Đã bỏ chặn'}</b> ${target === 'asn' ? 'ASN' : 'quốc gia'} <code>${r.value || value}</code> ở tường lửa Cloudflare.`
      : `❌ <b>Không thực hiện được:</b> ${r.error || (r.notFound ? 'không tìm thấy lệnh chặn' : 'lỗi không rõ')}`);
    return;
  }

  // ─── LỆNH: TỔNG KẾT AN NINH ─────────────────────────────────────────────────
  // Cùng bản tin mà cron gửi 08:00 mỗi sáng — Boss gọi lại bất cứ lúc nào.
  if (findCommand(text)?.id === 'security') {
    const hours = Math.min(168, Number(text.match(/\d{1,3}/)?.[0] || 24));
    const { securityDigest } = await import('../services/securityEnforcement.js');
    await sendTelegramMessage(chatId, await securityDigest(hours));
    return;
  }

  // ─── LỆNH: LỖI MÁY CHỦ GẦN NHẤT ─────────────────────────────────────────────
  // Gộp theo nội dung: một lỗi lặp 200 lần là MỘT dòng kèm số đếm, chứ không
  // phải 200 dòng giống hệt nhau đẩy hết những lỗi khác ra khỏi màn hình.
  if (findCommand(text)?.id === 'errors') {
    const { errorDigest } = await import('../utils/alert.js');
    await sendTelegramMessage(chatId, await errorDigest(Number(text.match(/\d{1,2}/)?.[0] || 5)));
    return;
  }

  if (lowerText === 'báo cáo' || lowerText === 'bao cao' || lowerText === 'briefing' || lowerText === 'status') {
    const [totalUsers, pendingTickets] = await Promise.all([
      Bio.countDocuments(),
      SupportTicket.countDocuments({ status: 'pending' }),
    ]);

    const reportHtml = `
📊 <b>BÁO CÁO TỔNG QUAN TỪ AI QUẢN GIA</b>

👥 <b>Tổng thành viên:</b> ${totalUsers.toLocaleString()} người
📩 <b>Support Ticket chờ duyệt:</b> ${pendingTickets} ticket
🟢 <b>Bảo trì hệ thống:</b> ${global.IS_SYSTEM_MAINTENANCE ? '🔴 DANG BAT' : '🟢 KHONG'}
    `.trim();

    await sendTelegramMessage(chatId, reportHtml);
    return;
  }

  // ─── 5. QUẢN GIA AI: DỊCH TIẾNG NGƯỜI THÀNH HÀNH ĐỘNG ───────────────────────
  // Lệnh gõ tay ở trên đòi ĐÚNG cú pháp; nhớ hết 17 mẫu là việc của máy, không
  // phải của Boss. Ở đây quản gia đọc câu nói thường rồi CHỌN một lệnh trong
  // danh mục (telegramCommands.js) — chọn, chứ không tự chế ra lệnh mới.
  //
  // Việc chỉ đọc thì chạy luôn. Việc có ghi (tiền, khoá, danh tính, gửi cho
  // người dùng) thì dừng lại ở một nút xác nhận: đúng luật "hành động ghi phải
  // có người duyệt" của docs/ai-workforce.md, và cũng là cái đảm bảo một câu
  // hiểu nhầm không bao giờ tự trừ tiền của ai.
  if (!allowAi) return;
  try {
    // Quản gia TỰ tra dữ liệu nó cần (askButler gọi công cụ), thay vì mỗi tin
    // nhắn — kể cả "chào em" — đều nã 8 truy vấn Mongo dựng sẵn một cục ngữ
    // cảnh. Vẫn trả về { reply, command }; command phải khớp danh mục mới chạy.
    const { askButler } = await import('../services/telegramButler.js');
    const { reply, command: proposed } = await askButler({
      text,
      history: await recentTurns(chatId),
    });

    const replyText = reply
      || '🤖 <b>Quản Gia Hugo:</b> Dạ thưa Boss, AI đang quá tải hoặc hết hạn mức nên em chưa nghĩ ra câu trả lời. Boss thử lại sau ít phút, hoặc gõ <code>Trợ giúp</code> nhé.';
    await rememberTurn(chatId, text, replyText);

    // Lệnh AI đề xuất phải khớp trọn vẹn một mẫu trong danh mục. Không khớp thì
    // coi như AI chỉ đang trò chuyện — thà bỏ sót một hành động còn hơn chạy
    // một câu tự chế lên dữ liệu thật.
    const command = findCommand(proposed);

    if (command && !command.danger) {
      // Việc chỉ đọc: làm luôn, không bắt Boss bấm thêm nút nào.
      await sendTelegramMessage(chatId, replyText);
      return processTelegramUpdate(
        { message: { chat: { id: chatId }, text: proposed } },
        { allowAi: false },
      );
    }

    let inlineButtons = null;
    let finalReply = replyText;
    if (command) {
      inlineButtons = { inline_keyboard: [[
        { text: '✅ Đồng ý, làm đi', callback_data: `cb_run:${await stashCommand(proposed)}` },
        { text: '✋ Thôi', callback_data: 'cb_run_cancel' },
      ]] };
      finalReply += `\n\n⚡ <b>Em sẽ chạy lệnh:</b>\n<code>${proposed}</code>${await previewTarget(proposed)}`;
    }

    await sendTelegramMessage(chatId, finalReply, 'HTML', inlineButtons);
  } catch (err) {
    console.error('[Telegram AI Butler Error]', err);
    await sendTelegramMessage(chatId, `🤖 <b>Quản Gia Hugo:</b> Dạ thưa Boss, em đã nhận lệnh <code>${text}</code> nhưng gặp trục trặc. Boss gõ <code>Trợ giúp</code> để dùng lệnh trực tiếp nhé.`);
  }
}

// Bí mật webhook: Telegram gắn nó vào header X-Telegram-Bot-Api-Secret-Token,
// đây là THỨ DUY NHẤT chứng minh request đến từ Telegram. Không có nó thì ai
// biết URL cũng POST được `{message:{chat:{id:<id Boss>},text:"Khóa tài khoản ..."}}`
// và chiếm trọn quyền admin. Suy ra từ JWT_SECRET để khỏi thêm biến môi trường
// và vẫn ổn định qua mỗi lần khởi động lại.
// ponytail: đổi sang biến TELEGRAM_WEBHOOK_SECRET riêng nếu sau này cần xoay
// khóa webhook mà không xoay JWT_SECRET.
function webhookSecret() {
  if (process.env.TELEGRAM_WEBHOOK_SECRET) return process.env.TELEGRAM_WEBHOOK_SECRET;
  return crypto.createHash('sha256').update(`${JWT_SECRET}:telegram-webhook`).digest('hex').slice(0, 48);
}

// POST /api/telegram/webhook
// Cùng lý do như so mã OTP: `!==` rò rỉ độ dài khớp qua thời gian phản hồi.
function sameSecret(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

router.post('/webhook', async (req, res) => {
  if (!sameSecret(req.get('X-Telegram-Bot-Api-Secret-Token'), webhookSecret())) {
    console.warn(`⚠️ Telegram webhook: sai secret token, từ chối (IP ${req.ip}).`);
    return res.status(403).send('Forbidden');
  }
  res.status(200).send('OK');
  try {
    await processTelegramUpdate(req.body);
  } catch (error) {
    console.error('[Telegram Webhook Error]', error);
  }
});

// GET /api/telegram/status — thẻ "Bot Telegram" trong tab Giám sát hệ thống.
router.get('/status', requireAdmin, async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || token.includes('YOUR_') || !chatId) {
    return res.json({
      success: true,
      configured: false,
      mode: 'off',
      hint: 'Thiếu TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID trong apps/server/.env — cảnh báo sẽ không tới được Telegram.',
    });
  }
  try {
    const [me, wh] = await Promise.all([
      fetch(`https://api.telegram.org/bot${token}/getMe`).then((r) => r.json()),
      fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`).then((r) => r.json()),
    ]);
    res.json({
      success: true,
      configured: true,
      mode: currentMode,
      botUsername: me.ok ? me.result.username : null,
      botOk: Boolean(me.ok),
      botError: me.ok ? null : me.description,
      chatId,
      webhookUrl: wh.ok ? wh.result.url || '' : '',
      pendingUpdates: wh.ok ? wh.result.pending_update_count : null,
      lastError: wh.ok ? wh.result.last_error_message || null : null,
    });
  } catch (error) {
    res.status(502).json({ success: false, error: error.message });
  }
});

// POST /api/telegram/test — bắn 1 tin thật về máy Boss để biết đường dây còn sống.
router.post('/test', requireAdmin, async (req, res) => {
  const result = await sendTelegramAlert(
    `✅ <b>[KIỂM TRA KẾT NỐI]</b>\nAdmin Dashboard vừa gửi thử một tin lúc <b>${new Date().toLocaleString('vi-VN')}</b>.\nBoss đọc được tin này nghĩa là đường gửi cảnh báo đang thông.`
  );
  res.json({ success: Boolean(result.success && !result.simulated), ...result });
});

// ─── Khởi động bot ───────────────────────────────────────────────────────────
let currentMode = 'off'; // off | webhook | polling | send-only

/**
 * Production (có URL công khai) → webhook: Telegram tự đẩy tin sang, lúc rảnh
 * tốn 0 băng thông. Long-polling gọi api.telegram.org mỗi 10s suốt ngày đêm,
 * đúng cái kiểu poll đã ngốn băng thông outbound của Render lần trước.
 *
 * Dev thì MẶC ĐỊNH chỉ gửi, không nhận: bot chỉ có một token, máy dev mà bật
 * polling là Telegram gỡ webhook của production và bot thật câm lặng. Muốn thử
 * nhận lệnh dưới máy thì đặt TELEGRAM_ENABLE_POLLING=true (nhớ chạy lại
 * production một lần để đặt lại webhook).
 */
export async function initTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || token.includes('YOUR_')) {
    currentMode = 'off';
    console.warn('⚠️ Telegram bot TẮT: thiếu TELEGRAM_BOT_TOKEN trong apps/server/.env — không nhận lệnh, không gửi được cảnh báo.');
    return currentMode;
  }
  if (!process.env.TELEGRAM_CHAT_ID) {
    console.warn('⚠️ Thiếu TELEGRAM_CHAT_ID — bot sẽ không biết gửi OTP cho ai.');
  }

  const base = (process.env.PUBLIC_BASE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
  if (base) {
    const url = `${base}/api/telegram/webhook`;
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          secret_token: webhookSecret(),
          allowed_updates: ['message', 'callback_query'],
          // Bỏ hàng đợi cũ: phát lại một lệnh từ tuần trước là chạy lần hai.
          drop_pending_updates: true,
        }),
      }).then((x) => x.json());
      if (r.ok) {
        currentMode = 'webhook';
        console.log(`🤖 Telegram bot: webhook → ${url}`);
      } else {
        currentMode = 'off';
        console.error(`❌ Telegram setWebhook thất bại: ${r.description}`);
      }
    } catch (e) {
      currentMode = 'off';
      console.error(`❌ Telegram setWebhook lỗi mạng: ${e.message}`);
    }
    return currentMode;
  }

  // Chỉ bật khi được YÊU CẦU rõ ràng. Trước đây điều kiện còn kèm
  // `NODE_ENV !== 'production'`, nghĩa là mọi máy dev đều tự bật long-polling —
  // trái hẳn với chú thích ngay trên, và tệ hơn: dòng deleteWebhook bên dưới gỡ
  // luôn webhook của production, làm bot thật câm cho tới lần deploy sau. Triệu
  // chứng nhìn thấy được là log dev đầy "getUpdates lỗi 409" mỗi phút.
  if (process.env.TELEGRAM_ENABLE_POLLING === 'true') {
    await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`).catch(() => {});
    startTelegramLongPolling();
    return currentMode;
  }

  currentMode = 'send-only';
  console.log('🤖 Telegram bot: chỉ GỬI cảnh báo. Nhận lệnh tắt ở máy dev — bật bằng TELEGRAM_ENABLE_POLLING=true.');
  return currentMode;
}

// ─── Long Polling Background Engine ──────────────────────────────────────────
let isPollingStarted = false;
let lastUpdateId = 0;
let lastPollErrorLog = 0;

export function startTelegramLongPolling() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || token.includes('YOUR_')) {
    console.warn('⚠️ Telegram bot TẮT: thiếu TELEGRAM_BOT_TOKEN trong apps/server/.env — không nhận lệnh, không gửi được cảnh báo.');
    return;
  }
  if (isPollingStarted) return;

  isPollingStarted = true;
  currentMode = 'polling';
  console.log('🤖 Telegram bot: long-polling (chế độ dev — webhook production đã bị gỡ).');

  async function poll() {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?offset=${lastUpdateId + 1}&timeout=10`);
      const data = await res.json();
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          lastUpdateId = update.update_id;
          await processTelegramUpdate(update);
        }
      } else if (!data.ok) {
        // 409 = có webhook đang bật, Telegram từ chối getUpdates. Nuốt im lặng
        // thì bot "chết" mà log sạch bong — phải nói ra, nhưng mỗi giây một
        // dòng thì lại nhấn chìm mọi log khác, nên 1 phút nhắc 1 lần.
        if (Date.now() - lastPollErrorLog > 60000) {
          lastPollErrorLog = Date.now();
          console.warn(`⚠️ Telegram getUpdates lỗi ${data.error_code}: ${data.description}`);
          if (data.error_code === 409) {
            console.warn('   → Đang có webhook (thường là production). Máy dev và production KHÔNG dùng chung một bot được: tắt TELEGRAM_ENABLE_POLLING, hoặc gỡ webhook nếu muốn nhận lệnh dưới máy.');
          }
        }
      }
    } catch {
      // Ignore network dropouts
    } finally {
      setTimeout(poll, 1000);
    }
  }

  poll();
}

export default router;
