/**
 * @file packages/shared/emailChannels.js
 * Centralized email channel registry for Hugo Studio ecosystem.
 *
 * Provides single source of truth for:
 * - contact@hugowishpax.studio (Dự án, dữ liệu cá nhân, pháp lý)
 * - support@hugowishpax.studio (Hỗ trợ kỹ thuật, tài khoản, lỗi PWA/web)
 * - education@hugowishpax.studio (Trang học tập)
 * - adv@hugowishpax.studio (Báo chí, cộng đồng)
 */

export const EMAIL_CHANNELS = {
  CONTACT: {
    id: "contact",
    address: "contact@hugowishpax.studio",
    icon: "mail",
    badge: "Projects & Legal",
    label: {
      vi: "Dự án & Pháp lý",
      en: "Projects & Legal",
      zh: "项目与法律",
    },
    description: {
      vi: "Hỏi về dự án, dữ liệu cá nhân và các vấn đề pháp lý.",
      en: "Questions about projects, personal data and legal matters.",
      zh: "项目、个人数据与法律相关问题。",
    },
    defaultSubject: {
      vi: "[Dự án] Xin chào Hugo Studio",
      en: "[Project] Hello Hugo Studio",
      zh: "[项目] 您好，Hugo Studio",
    },
  },

  SUPPORT: {
    id: "support",
    address: "support@hugowishpax.studio",
    icon: "support_agent",
    badge: "Member Support",
    label: {
      vi: "Hỗ trợ Kỹ thuật & Thành viên",
      en: "Technical & Member Support",
      zh: "技术与会员支持",
    },
    description: {
      vi: "Xử lý sự cố tài khoản, lỗi giao diện / PWA, khiếu nại và kháng nghị bảo mật.",
      en: "Account troubleshooting, UI/PWA bugs, and security appeals.",
      zh: "账户异常处理、界面/PWA报错以及安全申诉。",
    },
    defaultSubject: {
      vi: "[Hỗ trợ] Yêu cầu hỗ trợ kỹ thuật / Tài khoản",
      en: "[Support] Technical & Account Assistance Request",
      zh: "[支持] 技术支持与账户问题求助",
    },
  },

  EDUCATION: {
    id: "education",
    address: "education@hugowishpax.studio",
    icon: "school",
    badge: "Learning",
    label: {
      vi: "Học tập",
      en: "Learning",
      zh: "学习",
    },
    description: {
      vi: "Hỏi về bài học và trang học tập.",
      en: "Questions about lessons and the learning site.",
      zh: "关于课程和学习网站的问题。",
    },
    defaultSubject: {
      vi: "[Học tập] Câu hỏi về bài học",
      en: "[Learning] Question about a lesson",
      zh: "[学习] 关于课程的问题",
    },
  },

  ADV: {
    id: "adv",
    address: "adv@hugowishpax.studio",
    icon: "campaign",
    badge: "Press",
    label: {
      vi: "Báo chí & Cộng đồng",
      en: "Press & Community",
      zh: "媒体与社区",
    },
    description: {
      vi: "Báo chí, sự kiện và hoạt động cộng đồng.",
      en: "Press, events and community activities.",
      zh: "媒体、活动与社区事务。",
    },
    defaultSubject: {
      vi: "[Cộng đồng] Xin chào Hugo Studio",
      en: "[Community] Hello Hugo Studio",
      zh: "[社区] 您好，Hugo Studio",
    },
  },
};

/**
 * Lấy kênh theo ID hoặc key.
 * @param {string} keyOrId - 'contact' | 'support' | 'education' | 'adv' (case-insensitive)
 * @returns {typeof EMAIL_CHANNELS.CONTACT}
 */
function getEmailChannel(keyOrId = "contact") {
  const normalized = String(keyOrId || "contact").trim().toUpperCase();
  if (EMAIL_CHANNELS[normalized]) return EMAIL_CHANNELS[normalized];

  const lower = normalized.toLowerCase();
  const matched = Object.values(EMAIL_CHANNELS).find((ch) => ch.id === lower);
  return matched || EMAIL_CHANNELS.CONTACT;
}

/**
 * Tạo liên kết mailto hoàn chỉnh với tiêu đề và nội dung được mã hoá chuẩn URL.
 * @param {string} channelKeyOrId
 * @param {Object} [options]
 * @param {string} [options.subject]
 * @param {string} [options.body]
 * @param {string} [options.lang='vi']
 * @returns {string}
 */
export function createMailtoUrl(channelKeyOrId, { subject, body, lang = "vi" } = {}) {
  const channel = getEmailChannel(channelKeyOrId);
  const resolvedSubject = subject || channel.defaultSubject[lang] || channel.defaultSubject.vi;
  
  const params = new URLSearchParams();
  if (resolvedSubject) params.set("subject", resolvedSubject);
  if (body) params.set("body", body);

  const query = params.toString();
  return `mailto:${channel.address}${query ? `?${query}` : ""}`;
}

