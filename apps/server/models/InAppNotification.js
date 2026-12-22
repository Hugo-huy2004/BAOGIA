import mongoose from 'mongoose';

const MAX_PER_ACCOUNT = 100;

/** Thông báo của tính năng đã gỡ, còn trong DB tới khi TTL 90 ngày dọn. */
export const RETIRED_CATEGORIES = ['joy', 'payment', 'package'];

const schema = new mongoose.Schema({
  email:     { type: String, required: true, index: true },
  type:      { type: String, enum: ['success', 'warning', 'info', 'error'], default: 'info' },
  category:  { type: String, enum: ['verification', 'system', 'wellness', 'security', 'general'], default: 'system' },
  title:     { type: String, required: true },
  message:   { type: String, default: '' },
  read:      { type: Boolean, default: false },
  actionUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },

  // ── Nội dung đa ngôn ngữ ────────────────────────────────────────────────
  // `title`/`message` ở trên là câu tiếng Việt dựng sẵn: chỉ còn dùng cho tin
  // admin tự viết và cho những bản ghi cũ tạo trước khi có khoá. Mọi thông báo
  // hệ thống sinh ra giờ lưu KHOÁ + THAM SỐ, còn câu chữ do phía hiển thị dựng
  // theo ngôn ngữ người đọc (packages/shared/notificationText.js). Chữ đã ghi vào DB thì
  // vĩnh viễn không đổi ngôn ngữ được nữa — đó là lý do phải tách ra.
  i18nKey:    { type: String, default: '' },
  i18nParams: { type: mongoose.Schema.Types.Mixed, default: null },

  // ── THÔNG BÁO NÀY TỪ APP NÀO ────────────────────────────────────────────
  // Giá trị là `id` trong packages/shared/appRegistry.js (bio, aura…),
  // nên phía hiển thị tra thẳng ra TÊN CHUẨN đã dịch của app — cùng nguồn tên
  // mà AppFrame và Home đang dùng, không sinh thêm bảng tên thứ hai.
  // Rỗng = thông báo cấp hệ thống, không thuộc app nào.
  appId: { type: String, default: '' },
});

// Auto-delete after 90 days
schema.index({ createdAt: 1 }, { expireAfterSeconds: 7_776_000 });
schema.index({ email: 1, createdAt: -1 });
schema.index({ email: 1, read: 1 });
schema.index({ email: 1, read: 1, createdAt: -1 });

// Hard per-account cap — trims the oldest entries past MAX_PER_ACCOUNT right after every single
// create()/save(), keeping each account's table bounded regardless of the
// 90-day TTL above (which only kicks in much later).
schema.post('save', async function (doc) {
  const InAppNotification = doc.constructor;
  const count = await InAppNotification.countDocuments({ email: doc.email });
  if (count > MAX_PER_ACCOUNT) {
    const stale = await InAppNotification.find({ email: doc.email })
      .sort({ createdAt: 1 })
      .limit(count - MAX_PER_ACCOUNT)
      .select('_id');
    await InAppNotification.deleteMany({ _id: { $in: stale.map(d => d._id) } });
  }
});

const InAppNotification = mongoose.model('InAppNotification', schema);

export default InAppNotification;
