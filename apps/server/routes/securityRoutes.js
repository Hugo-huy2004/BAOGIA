import express from 'express';
import { requireMember } from '../middleware/authMiddleware.js';
import SecurityAppeal from '../models/SecurityAppeal.js';
import { findActiveSecurityBlock } from '../services/securityEnforcement.js';
import { uploadAppealImage } from '../utils/cloudinary.js';
import { memberAuth } from '../auth/betterAuth.js';
import { sendTelegramPhoto } from '../services/telegramService.js';

const router = express.Router();

// Kháng nghị mở khoá TỰ NGUYỆN: người bị khoá TỰ bấm nút, TỰ chụp ảnh + chia sẻ
// vị trí (trình duyệt xin quyền rõ ràng), gửi về cho Boss xem rồi bấm duyệt.
// Đây là chỗ camera + vị trí dùng ĐÚNG và HỢP PHÁP: có đồng ý minh bạch, phục
// vụ chính người dùng đang muốn mở khoá cho mình. KHÔNG auth vì người này đang
// bị khoá ngoài cổng; danh tính lấy từ email họ khai + lệnh khoá đang tồn tại.
// ponytail: "rate-limit" chính là phải ĐANG bị khoá mới gửi được, cộng giới hạn
// một kháng nghị chờ mỗi ca — chưa cần thêm rate-limiter riêng.
router.post('/appeal', async (req, res) => {
  try {
    const { caseId = '', email = '', image = '', lat, lng, accuracy } = req.body || {};
    const cleanEmail = String(email).trim().toLowerCase();

    // Chỉ nhận kháng nghị từ người ĐANG THỰC SỰ bị khoá — không mở một cổng
    // nhận-ảnh cho bất kỳ ai gửi selfie vào hệ thống.
    const block = await findActiveSecurityBlock({ email: cleanEmail });
    if (!block) return res.status(400).json({ error: 'Không tìm thấy tài khoản đang bị khoá khớp thông tin.' });

    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Thiếu ảnh xác minh.' });
    }
    // ~4MB base64 ≈ 3MB ảnh: đủ cho một selfie, chặn tải nặng.
    if (image.length > 5_600_000) return res.status(413).json({ error: 'Ảnh quá lớn (tối đa ~4MB).' });

    // Một ca chỉ một kháng nghị chờ: chống spam ảnh về Boss.
    const existing = await SecurityAppeal.findOne({ email: cleanEmail, status: 'pending' }).lean();
    if (existing) return res.json({ success: true, message: 'Đã nhận kháng nghị trước đó, đang chờ xét duyệt.' });

    const imageUrl = await uploadAppealImage(image);
    const hasGeo = Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
    const appeal = await SecurityAppeal.create({
      caseId: caseId || block.lastCaseId || '',
      email: cleanEmail,
      imageUrl,
      lat: hasGeo ? Number(lat) : null,
      lng: hasGeo ? Number(lng) : null,
      accuracy: Number(accuracy) || null,
      ip: req.ip,
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const mapLink = hasGeo ? `https://www.google.com/maps?q=${lat},${lng}` : null;
    const geoLine = hasGeo
      ? `📍 Vị trí: <a href="${mapLink}">${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}</a> (±${Math.round(Number(accuracy) || 0)}m)\n`
      : '📍 Người dùng không chia sẻ vị trí\n';
    const caption = `🙋 <b>[KHÁNG NGHỊ MỞ KHOÁ — TỰ NGUYỆN]</b>\n\n`
      + `👤 <code>${cleanEmail}</code>\n`
      + `📌 Case: <code>${appeal.caseId || 'N/A'}</code>\n`
      + geoLine
      + `\n<i>Ảnh do người dùng tự chụp để chứng minh chính chủ.</i>`;

    await sendTelegramPhoto(imageUrl, caption, {
      inline_keyboard: [[
        { text: '✅ Mở khoá', callback_data: `cb_appeal_ok:${appeal._id}` },
        { text: '🚫 Từ chối', callback_data: `cb_appeal_no:${appeal._id}` },
      ]],
    });

    return res.json({ success: true, message: 'Đã gửi kháng nghị. Chúng tôi sẽ xem xét sớm.' });
  } catch (error) {
    console.error('[security appeal]', error.message);
    return res.status(500).json({ error: 'Không gửi được kháng nghị, vui lòng thử lại.' });
  }
});

// GET /api/security/my-status — Trung tâm An ninh của thành viên: một màn để
// người dùng THẤY mình được bảo vệ (tạo lòng tin, đúng tinh thần "như ngân
// hàng"). Chỉ đọc, chỉ về chính mình.
router.get('/my-status', requireMember, async (req, res) => {
  try {
    const ctx = await memberAuth().$context;
    const user = await ctx.internalAdapter.findUserByEmail(req.memberEmail);
    const passkeys = user?.user
      ? await ctx.adapter.count({ model: 'passkey', where: [{ field: 'userId', value: user.user.id }] })
      : 0;

    res.json({ passkeys, hasPasskey: passkeys > 0 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
