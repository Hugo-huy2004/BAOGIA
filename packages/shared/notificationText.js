/**
 * Chữ của thông báo — MỘT nguồn duy nhất cho cả trình duyệt lẫn máy chủ.
 *
 * Trước đây máy chủ ghi thẳng câu tiếng Việt vào MongoDB ("Đã mở dùng thử…",
 * "Thanh toán thành công!"), nên máy đặt tiếng Hàn mở hộp thư vẫn thấy tiếng
 * Việt và không có cách nào sửa: câu đã nằm trong dữ liệu rồi.
 *
 * Giờ máy chủ chỉ lưu KHOÁ + THAM SỐ (`i18nKey` / `i18nParams` trong
 * models/InAppNotification.js), còn câu chữ dựng lúc hiển thị theo ngôn ngữ
 * người đọc đang dùng. Thông báo đẩy thì máy chủ dựng sẵn theo ngôn ngữ của
 * từng thiết bị (`NotificationSubscription.device.locale`) vì hệ điều hành vẽ
 * nó, không phải app.
 *
 * File nằm ở `shared/` chứ không phải trong bộ i18n của frontend: máy chủ cũng
 * phải đọc được để soạn push. Hai bản chép tay ở hai phía chắc chắn sẽ lệch.
 *
 * Quy ước khoá:
 *   `event.<tên>.title`    — tiêu đề của một sự kiện.
 *   `event.<tên>.message`  — câu mô tả của chính sự kiện đó.
 *
 * ── GIỌNG VĂN: LONG TRỌNG TUYÊN BỐ, HÁN VIỆT CUNG ĐÌNH ─────────────────────
 * Thông báo của Hugo Studio là lời TUYÊN CÁO, không phải tin nhắn tán gẫu. Giọng
 * chuẩn ở đây là Apple gặp Hoàng Gia: câu ngắn và rõ như Apple, phẩm cách và
 * kính ngữ như một văn thư chính thức.
 *
 * Bản TIẾNG VIỆT viết theo THỂ VĂN CHIẾU CHỈ: nêu cớ trước, tuyên sau.
 *
 *   "Nay xét…"      — mở đầu bằng sự việc làm căn cứ
 *   "Chiếu theo…"   — dẫn điều đã định trước đó
 *   "Kính trình…"   — khi bề dưới trình lên
 *   "Kính ban…"     — khi bề trên ban xuống
 *   "Kính mong…"    — lời kết, chỗ đặt nguyện vọng
 *
 * Từ ngữ dùng Hán Việt chuẩn:
 *
 *   thụ lĩnh (không "nhận")        · chi dụng (không "tiêu")
 *   thẩm định (không "xem xét")    · tái thẩm định (không "xét lại")
 *   phong toả (không "khoá")       · đình chỉ (không "đóng băng")
 *   đệ trình (không "nộp")         · phê chuẩn (không "duyệt")
 *   duyên do (không "lý do")       · tặng phẩm (không "món quà")
 *   khai mở (không "mở")           · đáo hạn (không "tới hạn")
 *
 * NHƯNG không ép mọi từ thuần Việt thành chữ hiểm. "ngày", "tuần", "nút", "tệp"
 * không có bản Hán Việt nào dễ hiểu hơn. Một thông báo trang trọng tới mức
 * không ai hiểu thì cũng vô dụng như một thông báo suồng sã — trang trọng là để
 * người đọc thấy được tôn trọng, không phải để người viết khoe chữ.
 *
 * LUẬT:
 *   · Xưng hô: "Quý thành viên" / "you" / "阁下". KHÔNG "bạn", "cậu", "mày".
 *   · Động từ tuyên cáo: "đã được ban", "xin trân trọng", "đã được ghi nhận".
 *   · KHÔNG dấu chấm than. Sự trang trọng không cần lớn tiếng.
 *   · KHÔNG từ đệm suồng sã: "nhé", "nha", "luôn", "ngay và luôn".
 *   · KHÔNG emoji trong câu chữ — biểu tượng thuộc về giao diện, không thuộc
 *     về lời tuyên cáo.
 *   · Danh từ trang trọng: "chứng từ" thay "mã đơn", "khoản thưởng" thay "quà".
 *
 * `npm run check:notification-tone` canh những luật đếm được ở trên.
 *
 * Tham số viết dạng {{tên}}. Giá trị là chuỗi ngày ISO sẽ tự động đổi sang
 * định dạng ngày của ngôn ngữ đang dựng.
 */

const LANGUAGES = ["vi", "en", "zh"];

export const NOTIFICATION_TEXT = {
  vi: {

    "event.newSignIn.title": "Có lượt đăng nhập mới",
    "event.newSignIn.message": "Tài khoản của Quý thành viên vừa được đăng nhập trên {{device}}. Nếu không phải Quý thành viên, kính mong mở Trung Tâm An Ninh và đăng xuất thiết bị đó ngay.",
    "event.welcome.title": "Kính chào Quý thành viên",
    "event.welcome.message": "Hugo Studio hân hạnh đón tiếp. Từ nay tin bảo mật và thông báo về tài khoản sẽ được báo tới Quý thành viên ngay lập tức.",
    "event.profileIncomplete.title": "Hồ sơ còn khuyết thông tin",
    "event.profileIncomplete.message": "Nay xét hồ sơ của Quý thành viên chưa khai đủ thông tin bắt buộc. Kính mong Quý thành viên hoàn tất để mở khoá toàn phần các tiện ích của Hugo Studio.",
    "event.wellnessNudge.title": "Đôi lời vấn an",
    "event.wellnessNudge.message": "Hugo Studio kính gửi Quý thành viên đôi lời trong ngày hôm nay.",
    "event.todayRemoved.sensitive.title": "Bài đăng đã được gỡ khỏi Today",
    "event.todayRemoved.sensitive.message": "Nay xét bài đăng của Quý thành viên có nội dung nhạy cảm, trái với điều lệ cộng đồng.\n\nCăn cứ quy chế, bài đã được gỡ khỏi Today và ghi nhận lần cảnh cáo thứ {{strike}} trên ba; lần thứ ba trong bảy ngày, tài khoản sẽ bị phong toả.\n\nKính mong Quý thành viên lưu tâm. Nếu có nhầm lẫn, xin liên hệ support@hugowishpax.studio",
    "event.todayRemoved.provocative.title": "Bài đăng đã được gỡ khỏi Today",
    "event.todayRemoved.provocative.message": "Nay xét bài đăng của Quý thành viên có khiêu khích, kích động, trái với điều lệ cộng đồng.\n\nCăn cứ quy chế, bài đã được gỡ khỏi Today và ghi nhận lần cảnh cáo thứ {{strike}} trên ba; lần thứ ba trong bảy ngày, tài khoản sẽ bị phong toả.\n\nKính mong Quý thành viên lưu tâm. Nếu có nhầm lẫn, xin liên hệ support@hugowishpax.studio",
    "event.todayRemoved.divisive.title": "Bài đăng đã được gỡ khỏi Today",
    "event.todayRemoved.divisive.message": "Nay xét bài đăng của Quý thành viên có công kích, gây chia rẽ một nhóm người, trái với điều lệ cộng đồng.\n\nCăn cứ quy chế, bài đã được gỡ khỏi Today và ghi nhận lần cảnh cáo thứ {{strike}} trên ba; lần thứ ba trong bảy ngày, tài khoản sẽ bị phong toả.\n\nKính mong Quý thành viên lưu tâm. Nếu có nhầm lẫn, xin liên hệ support@hugowishpax.studio",
    "event.todayRemoved.sexual.title": "Bài đăng đã được gỡ khỏi Today",
    "event.todayRemoved.sexual.message": "Nay xét bài đăng của Quý thành viên có nội dung khiêu dâm, trái với điều lệ cộng đồng.\n\nCăn cứ quy chế, bài đã được gỡ khỏi Today và ghi nhận lần cảnh cáo thứ {{strike}} trên ba; lần thứ ba trong bảy ngày, tài khoản sẽ bị phong toả.\n\nKính mong Quý thành viên lưu tâm. Nếu có nhầm lẫn, xin liên hệ support@hugowishpax.studio",
    "event.todayRemoved.profanity.title": "Bài đăng đã được gỡ khỏi Today",
    "event.todayRemoved.profanity.message": "Nay xét bài đăng của Quý thành viên có ngôn từ tục tĩu, trái với điều lệ cộng đồng.\n\nCăn cứ quy chế, bài đã được gỡ khỏi Today và ghi nhận lần cảnh cáo thứ {{strike}} trên ba; lần thứ ba trong bảy ngày, tài khoản sẽ bị phong toả.\n\nKính mong Quý thành viên lưu tâm. Nếu có nhầm lẫn, xin liên hệ support@hugowishpax.studio",
    "event.todayRemoved.harassment.title": "Bài đăng đã được gỡ khỏi Today",
    "event.todayRemoved.harassment.message": "Nay xét bài đăng của Quý thành viên có công kích, bắt nạt cá nhân, trái với điều lệ cộng đồng.\n\nCăn cứ quy chế, bài đã được gỡ khỏi Today và ghi nhận lần cảnh cáo thứ {{strike}} trên ba; lần thứ ba trong bảy ngày, tài khoản sẽ bị phong toả.\n\nKính mong Quý thành viên lưu tâm. Nếu có nhầm lẫn, xin liên hệ support@hugowishpax.studio",
    "event.todayCare.title": "Hugo Studio luôn ở bên Quý thành viên",
    "event.todayCare.message": "Nay đọc bài đăng của Quý thành viên, Hugo Studio xin được hỏi han đôi lời: những điều đang trải qua hẳn rất nặng nề, và Quý thành viên không phải một mình.\n\nKính mong Quý thành viên liên hệ Tổng đài 111 (miễn phí, 24/7), Ngày Mai +84963061414 (13:00–20:30, thứ Tư đến Chủ nhật), hoặc 115 khi nguy cấp.",
    "event.todayRestored.title": "Bài đăng đã được phục hồi",
    "event.todayRestored.message": "Nay tái thẩm định, bài đăng của Quý thành viên không vi phạm điều lệ.\n\nBài đã được phục hồi trên Today và lần cảnh cáo kèm theo đã được xoá bỏ.",
  },

  en: {

    "event.newSignIn.title": "New sign-in to your account",
    "event.newSignIn.message": "Your account was just signed in on {{device}}. If this wasn't you, open Security Center and sign that device out right away.",
    "event.welcome.title": "Welcome to Hugo Studio",
    "event.welcome.message": "Glad to have you here. From now on, security alerts and account notices will reach you right away.",
    "event.profileIncomplete.title": "Your profile is incomplete",
    "event.profileIncomplete.message": "Some required details are still missing from your profile. Please complete them to unlock the full Hugo Studio experience.",
    "event.wellnessNudge.title": "A word of care",
    "event.wellnessNudge.message": "Hugo Studio has a message intended for you today.",
    "event.todayRemoved.sensitive.title": "Your post was removed from Today",
    "event.todayRemoved.sensitive.message": "Your post was found to contain sensitive content, which breaks the community rules. It has been removed from Today and counts as warning {{strike}} of 3; a third warning within seven days locks the account. If this is a mistake, contact support@hugowishpax.studio",
    "event.todayRemoved.provocative.title": "Your post was removed from Today",
    "event.todayRemoved.provocative.message": "Your post was found to contain provocation or incitement, which breaks the community rules. It has been removed from Today and counts as warning {{strike}} of 3; a third warning within seven days locks the account. If this is a mistake, contact support@hugowishpax.studio",
    "event.todayRemoved.divisive.title": "Your post was removed from Today",
    "event.todayRemoved.divisive.message": "Your post was found to contain attacking or dividing a group of people, which breaks the community rules. It has been removed from Today and counts as warning {{strike}} of 3; a third warning within seven days locks the account. If this is a mistake, contact support@hugowishpax.studio",
    "event.todayRemoved.sexual.title": "Your post was removed from Today",
    "event.todayRemoved.sexual.message": "Your post was found to contain sexual content, which breaks the community rules. It has been removed from Today and counts as warning {{strike}} of 3; a third warning within seven days locks the account. If this is a mistake, contact support@hugowishpax.studio",
    "event.todayRemoved.profanity.title": "Your post was removed from Today",
    "event.todayRemoved.profanity.message": "Your post was found to contain profanity, which breaks the community rules. It has been removed from Today and counts as warning {{strike}} of 3; a third warning within seven days locks the account. If this is a mistake, contact support@hugowishpax.studio",
    "event.todayRemoved.harassment.title": "Your post was removed from Today",
    "event.todayRemoved.harassment.message": "Your post was found to contain harassing or bullying a person, which breaks the community rules. It has been removed from Today and counts as warning {{strike}} of 3; a third warning within seven days locks the account. If this is a mistake, contact support@hugowishpax.studio",
    "event.todayCare.title": "Hugo Studio is here with you",
    "event.todayCare.message": "We read your post and wanted to reach out: what you are going through sounds very heavy, and you are not alone. Please contact the 111 hotline (free, 24/7), Ngày Mai +84963061414 (13:00–20:30, Wednesday to Sunday), or 115 in an emergency.",
    "event.todayRestored.title": "Your post has been restored",
    "event.todayRestored.message": "On review, your post does not break the rules. It is back on Today and the warning has been cleared.",
  },

  zh: {

    "event.newSignIn.title": "账户有新的登录",
    "event.newSignIn.message": "阁下的账户刚刚在 {{device}} 上登录。如非阁下本人操作，请立即打开安全中心并退出该设备。",
    "event.welcome.title": "欢迎来到 Hugo Studio",
    "event.welcome.message": "Hugo Studio 竭诚欢迎阁下。今后 安全提醒与账户通知都会第一时间通知阁下。",
    "event.profileIncomplete.title": "资料尚未填写完整",
    "event.profileIncomplete.message": "阁下的资料仍有必填项未完成。敬请补全，以解锁 Hugo Studio 的全部功能。",
    "event.wellnessNudge.title": "问候一则",
    "event.wellnessNudge.message": "Hugo Studio 今日有一则专为阁下而备的讯息。",
    "event.todayRemoved.sensitive.title": "阁下的帖子已从 Today 移除",
    "event.todayRemoved.sensitive.message": "阁下的帖子含有敏感内容，违反社区规则，已从 Today 移除，并记为第 {{strike}} 次警告（共 3 次）；七天内第三次警告将锁定账户。如有误判，请联系 support@hugowishpax.studio",
    "event.todayRemoved.provocative.title": "阁下的帖子已从 Today 移除",
    "event.todayRemoved.provocative.message": "阁下的帖子含有挑衅或煽动，违反社区规则，已从 Today 移除，并记为第 {{strike}} 次警告（共 3 次）；七天内第三次警告将锁定账户。如有误判，请联系 support@hugowishpax.studio",
    "event.todayRemoved.divisive.title": "阁下的帖子已从 Today 移除",
    "event.todayRemoved.divisive.message": "阁下的帖子含有攻击或分化某一群体，违反社区规则，已从 Today 移除，并记为第 {{strike}} 次警告（共 3 次）；七天内第三次警告将锁定账户。如有误判，请联系 support@hugowishpax.studio",
    "event.todayRemoved.sexual.title": "阁下的帖子已从 Today 移除",
    "event.todayRemoved.sexual.message": "阁下的帖子含有色情内容，违反社区规则，已从 Today 移除，并记为第 {{strike}} 次警告（共 3 次）；七天内第三次警告将锁定账户。如有误判，请联系 support@hugowishpax.studio",
    "event.todayRemoved.profanity.title": "阁下的帖子已从 Today 移除",
    "event.todayRemoved.profanity.message": "阁下的帖子含有粗俗用语，违反社区规则，已从 Today 移除，并记为第 {{strike}} 次警告（共 3 次）；七天内第三次警告将锁定账户。如有误判，请联系 support@hugowishpax.studio",
    "event.todayRemoved.harassment.title": "阁下的帖子已从 Today 移除",
    "event.todayRemoved.harassment.message": "阁下的帖子含有骚扰或欺凌他人，违反社区规则，已从 Today 移除，并记为第 {{strike}} 次警告（共 3 次）；七天内第三次警告将锁定账户。如有误判，请联系 support@hugowishpax.studio",
    "event.todayCare.title": "Hugo Studio 一直在阁下身边",
    "event.todayCare.message": "我们读到了阁下的帖子，想对阁下说：阁下正在经历的一切想必十分沉重，阁下并不孤单。请联系 111 热线（免费，全天候）、Ngày Mai +84963061414（周三至周日 13:00–20:30），紧急情况请拨打 115。",
    "event.todayRestored.title": "阁下的帖子已恢复",
    "event.todayRestored.message": "经复核，阁下的帖子并未违规，已恢复至 Today，相关警告亦已撤销。",
  },
};

/** Mã ngôn ngữ hợp lệ, chấp nhận cả dạng "ko-KR" hoặc "zh_CN". */
export function notificationLanguage(input) {
  const code = String(input || "").toLowerCase().replace("_", "-").split("-")[0];
  return LANGUAGES.includes(code) ? code : "vi";
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T|$)/;

/**
 * Thay {{tham số}}; giá trị là ngày ISO thì đổi sang định dạng của ngôn ngữ.
 */
function interpolate(template, params, language) {
  return template.replace(/\{\{(\w+)\}\}/g, (whole, name) => {
    const value = params?.[name];
    if (value === undefined || value === null) return whole;
    if (typeof value === "string" && ISO_DATE.test(value)) {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) return date.toLocaleDateString(language);
    }
    if (typeof value === "number") return value.toLocaleString(language);
    return String(value);
  });
}

/**
 * Dựng tiêu đề + nội dung của một thông báo.
 *
 * Trả `null` khi không có khoá (thông báo cũ, hoặc tin admin tự viết) — nơi gọi
 * cứ dùng tiếp `title`/`message` đã lưu trong DB.
 */
export function renderNotification(key, params = {}, language = "vi") {
  if (!key) return null;
  const lang = notificationLanguage(language);
  const dict = NOTIFICATION_TEXT[lang];
  const fallback = NOTIFICATION_TEXT.vi;
  const pick = (name) => dict[name] ?? fallback[name] ?? null;

  const title = pick(`${key}.title`) ?? pick(key);
  if (!title) return null;
  const message = pick(`${key}.message`);

  return {
    title: interpolate(title, params, lang),
    // `note` là chữ người dùng tự viết (lời nhắn kèm quà, lý do của admin).
    // Không dịch được và cũng không nên dịch — nó thay hẳn câu mặc định.
    message: params?.note
      ? String(params.note)
      : (message ? interpolate(message, params, lang) : ""),
  };
}

