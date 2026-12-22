// Người dùng, học viên và bài nộp — router con của /api/admin (mount trong routes/adminRoutes.js).
import express from 'express';
import { buildUserOverview } from '../../services/adminUserOverview.js';
import crypto from 'crypto';
import { requireAdmin, invalidateMemberGate } from '../../middleware/authMiddleware.js';
import Bio from '../../models/Bio.js';
import { logAdminAuditAction } from './adminShared.js';

const router = express.Router();

router.get('/users/search', requireAdmin, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, data: [] });

    const searchRegex = new RegExp(q, 'i');
    
    // Search by email, displayName, or phone
    const users = await Bio.find({
      $or: [
        { email: searchRegex },
        { displayName: searchRegex },
        { phone: searchRegex }
      ]
    }).select('email displayName avatarUrl phone').limit(10).lean();

    res.json({ success: true, data: users });
  } catch (error) {
    console.error('User search error:', error);
    res.status(500).json({ error: 'Lỗi tìm kiếm' });
  }
});

// ─── DEEP USER MANAGEMENT ROUTES ─────────────────────────────────────────────

// GET /admin/users/:id/details - Soi thông tin chi tiết người dùng
router.get('/users/:id/details', requireAdmin, async (req, res) => {
  try {
    const Bio = (await import('../../models/Bio.js')).default;
    const SecurityEvent = (await import('../../models/SecurityEvent.js')).default;
    const SupportTicket = (await import('../../models/SupportTicket.js')).default;

    const bioDoc = await Bio.findById(req.params.id);
    if (!bioDoc) {
      return res.status(404).json({ error: 'Không tìm thấy hồ sơ người dùng' });
    }
    const bio = bioDoc.toObject({ getters: true });

    const [tickets, securityCount] = await Promise.all([
      SupportTicket.find({ email: bio.email }).sort({ createdAt: -1 }).limit(10).lean(),
      SecurityEvent.countDocuments({ emailHash: crypto.createHash('sha256').update(bio.email).digest('hex') })
    ]);

    res.json({
      success: true,
      bio,
      tickets,
      securityCount
    });
  } catch (err) {
    console.error('Error fetching user details:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /admin/users/:id/overview — hồ sơ 360°, gom mọi domain phía Member.
// `/details` cũ chỉ đọc 5 nguồn; xem `apps/server/services/adminUserOverview.js` để
// biết vì sao khoá tra cứu của từng model không giống nhau.
router.get('/users/:id/overview', requireAdmin, async (req, res) => {
  try {
    const Bio = (await import('../../models/Bio.js')).default;
    const bioDoc = await Bio.findById(req.params.id);
    if (!bioDoc) return res.status(404).json({ error: 'Không tìm thấy hồ sơ người dùng' });

    const bio = bioDoc.toObject({ getters: true });
    const { overview, failed } = await buildUserOverview(String(bio.email || '').toLowerCase(), bio._id);

    // `failed` đi kèm phản hồi thay vì bị nuốt: admin phải biết mảng nào chưa
    // đọc được, chứ không phải nhìn một ô trống rồi tưởng người dùng sạch.
    res.json({ success: true, bio, ...overview, failed });
  } catch (err) {
    console.error('[admin] user overview:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/users/:id/appeal/:appealId — duyệt hoặc từ chối kháng nghị mở khoá.
// Trước đây không có đường nào: người dùng gửi kháng nghị kèm ảnh và vị trí rồi
// nằm đó vĩnh viễn vì admin không có nút bấm.
router.post('/users/:id/appeal/:appealId', requireAdmin, async (req, res) => {
  try {
    const { decision, note } = req.body || {};
    if (!['approve', 'reject'].includes(decision)) {
      return res.status(400).json({ error: 'decision phải là approve hoặc reject' });
    }
    const SecurityAppeal = (await import('../../models/SecurityAppeal.js')).default;
    const appeal = await SecurityAppeal.findById(req.params.appealId);
    if (!appeal) return res.status(404).json({ error: 'Không tìm thấy đơn kháng nghị' });

    const status = decision === 'approve' ? 'approved' : 'rejected';

    if (decision === 'approve') {
      const SecurityBlock = (await import('../../models/SecurityBlock.js')).default;
      await SecurityBlock.updateMany(
        { email: appeal.email, active: true },
        { $set: { active: false, releasedAt: new Date(), releasedBy: 'admin-appeal' } },
      );
    }

    // Có quyết định là xoá sạch: selfie trên Cloudinary lẫn bản ghi vị trí/IP.
    const { purgeSecurityAppeal } = await import('../../services/memberAccountLifecycle.js');
    await purgeSecurityAppeal(appeal).catch((e) => console.error('[appeal purge]', e.message));

    await logAdminAuditAction(req, `appeal_${decision}`, null, appeal.email, `Kháng nghị mở khoá: ${decision}`, { appealId: String(appeal._id), note });
    res.json({ success: true, status });
  } catch (err) {
    console.error('[admin] appeal review:', err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /admin/users/:id/update-profile - Chỉnh sửa thông tin hồ sơ & Gia hạn ngày hết hạn (expiresAt)
router.put('/users/:id/update-profile', requireAdmin, async (req, res) => {
  try {
    const {
      displayName, headline, phone, address, jobTitle, education, expiresAt, addDays,
      countryCode, adminArea, locality, exactAddress, verifiedLatitude, verifiedLongitude,
      locationVerifiedAt,
      birthDay, birthMonth, birthYear, birthday, language, contactEmail, bio: bioText, avatarUrl,
    } = req.body;
    const Bio = (await import('../../models/Bio.js')).default;
    const bio = await Bio.findById(req.params.id);
    if (!bio) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    if (displayName !== undefined) bio.displayName = displayName;
    if (headline !== undefined) bio.headline = headline;
    if (phone !== undefined) bio.phone = phone;
    if (address !== undefined) bio.address = address;
    if (jobTitle !== undefined) bio.jobTitle = jobTitle;
    if (education !== undefined) bio.education = education;
    if (countryCode !== undefined) bio.countryCode = String(countryCode).toUpperCase();
    if (adminArea !== undefined) bio.adminArea = adminArea;
    if (locality !== undefined) bio.locality = locality;
    if (exactAddress !== undefined) bio.exactAddress = exactAddress;
    if (verifiedLatitude !== undefined) bio.verifiedLatitude = verifiedLatitude;
    if (verifiedLongitude !== undefined) bio.verifiedLongitude = verifiedLongitude;
    if (locationVerifiedAt !== undefined) bio.locationVerifiedAt = locationVerifiedAt ? new Date(locationVerifiedAt) : null;
    // Toạ độ do admin nhập tay: không có số đo GPS hay kết quả bản đồ đi kèm.
    if (verifiedLatitude !== undefined || verifiedLongitude !== undefined) {
      bio.locationMatch = verifiedLatitude || verifiedLongitude ? 'admin' : '';
      bio.locationAccuracy = 0;
      bio.locationGeocode = '';
    }
    // Ảnh đại diện: data:image → tải lên Cloudinary (thay ảnh cũ), '' → xoá.
    // Admin được vượt khoá chống giả mạo (antiDeepfakeLock) — khoá đó chặn kẻ
    // chiếm tài khoản đổi ảnh, không chặn người kiểm duyệt gỡ ảnh vi phạm.
    if (avatarUrl !== undefined) {
      if (typeof avatarUrl === 'string' && avatarUrl.startsWith('data:image/')) {
        const { uploadAvatar } = await import('../../utils/cloudinary.js');
        bio.avatarUrl = await uploadAvatar(avatarUrl, bio.email, bio.avatarUrl);
      } else if (avatarUrl === '') {
        if (bio.avatarUrl) {
          const { deleteAvatar } = await import('../../utils/cloudinary.js');
          await deleteAvatar(bio.avatarUrl).catch((error) => console.warn('[admin avatar delete]', error.message));
        }
        bio.avatarUrl = '';
      } else {
        return res.status(400).json({ error: 'Ảnh đại diện phải là ảnh tải lên hoặc rỗng để xoá.' });
      }
    }
    if (birthday !== undefined) bio.birthday = String(birthday).slice(0, 60);
    if (contactEmail !== undefined) bio.contactEmail = String(contactEmail).trim().toLowerCase().slice(0, 200);
    if (bioText !== undefined) bio.bio = String(bioText).slice(0, 2000);
    if (language !== undefined) {
      const code = String(language || '').toLowerCase();
      if (code && !['vi', 'en', 'zh'].includes(code)) return res.status(400).json({ error: 'Ngôn ngữ phải là vi, en hoặc zh.' });
      bio.language = code;
    }
    // Ngày sinh: thành viên chỉ khai được một lần rồi khoá — admin là người duy
    // nhất sửa được khi khai nhầm. Gửi cả ba số 0 (hoặc rỗng) để xoá, thành viên
    // sẽ được hỏi lại ở onboarding.
    if (birthDay !== undefined || birthMonth !== undefined || birthYear !== undefined) {
      const day = Number(birthDay) || 0;
      const month = Number(birthMonth) || 0;
      const year = Number(birthYear) || 0;
      const cleared = !day && !month && !year;
      const valid = Number.isInteger(day) && day >= 1 && day <= 31
        && Number.isInteger(month) && month >= 1 && month <= 12
        && Number.isInteger(year) && year >= 1900 && year <= new Date().getFullYear()
        && new Date(year, month - 1, day).getDate() === day;
      if (!cleared && !valid) return res.status(400).json({ error: 'Ngày sinh không hợp lệ.' });
      bio.birthDay = day;
      bio.birthMonth = month;
      bio.birthYear = year;
    }
    // Một số điện thoại chỉ thuộc một tài khoản (index unique) — báo rõ thay vì 500.
    if (bio.isModified('phone') && bio.phone && await Bio.exists({ phone: bio.phone, _id: { $ne: bio._id } })) {
      return res.status(409).json({ error: 'Số điện thoại này đã thuộc một tài khoản khác.' });
    }
    const memberGateChanged = [countryCode, adminArea, locality, exactAddress, verifiedLatitude, verifiedLongitude, locationVerifiedAt, birthDay, birthMonth, birthYear, language].some((value) => value !== undefined);

    // Gia hạn là quyền của admin (04/11/2026): cổng thành viên chỉ đọc expiresAt.
    const setAccessUntil = (date) => { bio.expiresAt = date; };
    if (addDays && !isNaN(Number(addDays))) {
      const currentExp = bio.expiresAt ? new Date(bio.expiresAt).getTime() : Date.now();
      const baseTime = Math.max(Date.now(), currentExp);
      setAccessUntil(new Date(baseTime + Number(addDays) * 24 * 60 * 60 * 1000));
    } else if (expiresAt) {
      const date = new Date(expiresAt);
      if (Number.isNaN(date.getTime())) return res.status(400).json({ error: 'Ngày hết hạn không hợp lệ.' });
      setAccessUntil(date);
    }

    if (!Array.isArray(bio.history)) {
      bio.history = [];
    }

    const expDateStr = bio.expiresAt && !isNaN(new Date(bio.expiresAt).getTime())
      ? new Date(bio.expiresAt).toLocaleDateString('vi-VN')
      : 'Vĩnh viễn';

    bio.history.push({
      type: 'info',
      icon: 'edit_note',
      title: 'Hồ sơ cập nhật bởi Admin',
      detail: `Admin đã điều chỉnh thông tin cá nhân và thời hạn sử dụng (${expDateStr}).`,
      timestamp: new Date()
    });
    if (bio.history.length > 50) bio.history = bio.history.slice(bio.history.length - 50);
    const changedFields = bio.modifiedPaths().filter((path) => !path.includes('.') && path !== 'history');
    await bio.save({ validateModifiedOnly: true });
    // Hạn dùng cũng nằm trong cổng thành viên (đã cache) — làm mới luôn.
    if (memberGateChanged || addDays || expiresAt) invalidateMemberGate(bio.email);

    // Ghi TÊN trường đã sửa (không ghi giá trị: nhật ký không được thành bản
    // sao thứ hai của dữ liệu nhạy cảm).
    logAdminAuditAction(req, 'UPDATE_USER_PROFILE', bio._id, bio.email, `Cập nhật hồ sơ & thời hạn HSD (${expDateStr}) cho ${bio.displayName}`, { fields: changedFields });

    res.json({
      success: true,
      message: `Đã cập nhật hồ sơ và thời hạn sử dụng cho ${bio.displayName}`,
      bio
    });
  } catch (err) {
    console.error('Error updating user profile & expiration:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/users/:id/revoke-session - Đăng xuất cưỡng chế & Thu hồi phiên làm việc
router.post('/users/:id/revoke-session', requireAdmin, async (req, res) => {
  try {
    const Bio = (await import('../../models/Bio.js')).default;
    const bio = await Bio.findById(req.params.id);
    if (!bio) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    const { revokeMemberSession } = await import('../../utils/memberSession.js');
    await revokeMemberSession(bio, 'Admin');

    logAdminAuditAction(req, 'REVOKE_SESSION', bio._id, bio.email, `Thu hồi phiên đăng nhập của ${bio.displayName}`);

    res.json({
      success: true,
      message: `Đã thu hồi phiên làm việc và đăng xuất cưỡng chế người dùng ${bio.displayName}`
    });
  } catch (err) {
    console.error('Error revoking user session:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /admin/users/:id/send-email - Gửi email trực tiếp cho người dùng
router.post('/users/:id/send-email', requireAdmin, async (req, res) => {
  try {
    const { subject, htmlMessage, instructions } = req.body;
    if (!subject) {
      return res.status(400).json({ error: 'Tiêu đề email (subject) là bắt buộc' });
    }

    const Bio = (await import('../../models/Bio.js')).default;
    const { sendAdminLetter, escapeHtml } = await import('../../services/emailService.js');

    const bio = await Bio.findById(req.params.id).lean();
    if (!bio || !bio.email) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin email của người dùng' });
    }

    const bodyContent = htmlMessage || `
        <p style="margin:0;">Kính gửi <strong>${escapeHtml(bio.displayName || bio.email)}</strong>,</p>
        <p style="white-space:pre-wrap;">${escapeHtml(instructions || 'Bạn có một thông báo mới từ Ban Quản trị Hugo Studio.')}</p>`;

    const result = await sendAdminLetter(bio.email, subject, bodyContent);
    if (!result.success) {
      return res.status(500).json({ error: result.error || 'Gửi email thất bại' });
    }

    logAdminAuditAction(req, 'SEND_EMAIL', bio._id, bio.email, `Gửi email "${subject}" đến ${bio.email}`);

    res.json({
      success: true,
      message: `Đã gửi email thành công tới ${bio.email}`
    });
  } catch (err) {
    console.error('Error sending direct email to user:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
