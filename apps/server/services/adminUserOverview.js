import crypto from 'node:crypto';

/**
 * Hồ sơ 360° của MỘT người dùng — gom mọi thứ họ để lại trên hệ thống.
 *
 * KHOÁ TRA CỨU KHÔNG ĐỒNG NHẤT, đây là chỗ dễ sai nhất:
 *   · phần lớn model khoá theo `email`
 *   · `LearningEvidence` khoá theo `ownerMemberId`, KHÔNG phải email
 * Tra nhầm khoá thì truy vấn trả về rỗng mà không báo lỗi — admin tưởng người
 * dùng sạch sẽ trong khi thật ra là mình hỏi sai câu.
 *
 * Mỗi nguồn chạy độc lập: một model hỏng hoặc chưa có collection thì phần đó
 * trả rỗng kèm `error`, các phần còn lại vẫn hiện. Một màn hình quản trị chết
 * trắng vì một truy vấn lỗi là vô dụng.
 */

const emailHashOf = (email) =>
  crypto.createHash('sha256').update(String(email || '').trim().toLowerCase()).digest('hex');

/** Nạp một model theo tên, trả null nếu tệp không tồn tại (bản triển khai cắt bớt). */
async function loadModel(name) {
  try {
    return (await import(`../models/${name}.js`)).default;
  } catch {
    return null;
  }
}

/** Chạy một truy vấn có rào: lỗi ở một mảng không được làm sập cả hồ sơ. */
async function section(name, run) {
  try {
    return { name, data: await run() };
  } catch (error) {
    return { name, data: null, error: error.message };
  }
}

const recent = (Model, filter, limit = 20, sort = { createdAt: -1 }) =>
  Model ? Model.find(filter).sort(sort).limit(limit).lean() : [];

const count = (Model, filter) => (Model ? Model.countDocuments(filter) : 0);

/**
 * @param {string} email  email của người dùng (đã chuẩn hoá thường)
 * @param {string} memberId  _id của Bio — dùng cho model khoá theo ownerMemberId
 */
export async function buildUserOverview(email, memberId) {
  const hash = emailHashOf(email);
  const byEmail = { email };

  const [
    SupportTicket,
    SecurityEvent, SecurityBlock, SecurityAppeal,
    NativePushDevice, NotificationSubscription, InAppNotification,
    ReadingSession, LearningEvidence,
  ] = await Promise.all([
    'SupportTicket',
    'SecurityEvent', 'SecurityBlock', 'SecurityAppeal',
    'NativePushDevice', 'NotificationSubscription', 'InAppNotification',
    'ReadingSession', 'LearningEvidence',
  ].map(loadModel));

  const sections = await Promise.all([
    // ── Hỗ trợ ────────────────────
    section('support', async () => ({
      tickets: await recent(SupportTicket, byEmail, 20),
    })),

    // ── An ninh ──────────────────────────────────────────────────────────
    section('security', async () => ({
      eventCount: await count(SecurityEvent, { emailHash: hash }),
      blocks: await recent(SecurityBlock, { $or: [{ email }, { emailHash: hash }] }, 10),
      appeals: await recent(SecurityAppeal, byEmail, 10),
    })),

    // ── Thiết bị và thông báo ────────────────────────────────────────────
    section('devices', async () => ({
      nativePush: await recent(NativePushDevice, byEmail, 10),
      webPush: await recent(NotificationSubscription, byEmail, 10),
      unreadNotifications: await count(InAppNotification, { email, read: false }),
    })),

    // ── Học tập và sức khoẻ ──────────────────────────────────────────────
    section('learning', async () => ({
      evidence: LearningEvidence && memberId
        ? await LearningEvidence.find({ ownerMemberId: memberId }).sort({ createdAt: -1 }).limit(20).lean()
        : [],
      reading: await recent(ReadingSession, byEmail, 10),
    })),

  ]);

  const overview = {};
  const failed = [];
  for (const { name, data, error } of sections) {
    overview[name] = data;
    if (error) failed.push({ section: name, error });
  }
  return { overview, failed };
}

export { emailHashOf };
