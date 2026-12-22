import { hasAppModule } from "../os/appIndex";
import { localeForLanguage } from "../../../i18n/languages";

/**
 * Chuẩn hoá dữ liệu cho trung tâm thông báo.
 */

/**
 * Nhóm hiển thị. Chỉ còn id + danh mục: nhãn tiếng Việt trước đây nằm ngay
 * trong này là một đường rò ngôn ngữ — mọi chữ hiện ra màn hình phải đi qua
 * i18n hoặc packages/shared/notificationText.js, không nơi nào khác.
 */
export const GROUPS = {
  account: { id: "account", categories: ["verification", "security"] },
  system: { id: "system", categories: ["system", "general", "wellness"] },
};

const CATEGORY_GROUP = new Map(
  Object.values(GROUPS).flatMap(g => g.categories.map(c => [c, g.id]))
);

/**
 * Icon + màu theo loại thông báo. Mỗi loại một khuôn mặt riêng để lướt mắt là
 * biết ngay việc gì, thay vì cả trang chỉ toàn một cái chuông giống nhau.
 */
const CATEGORY_STYLE = {
  verification: { icon: "verified", tint: "#0A84FF" },
  security: { icon: "shield_person", tint: "#FF453A" },
  wellness: { icon: "spa", tint: "#40C8E0" },
  system: { icon: "settings", tint: "#8E8E93" },
  general: { icon: "campaign", tint: "#FF9F0A" },
};

const CATEGORY_ICON = Object.fromEntries(
  Object.entries(CATEGORY_STYLE).map(([key, value]) => [key, value.icon])
);

/** Màu của một dòng — dùng cho vòng tròn icon và chấm chưa đọc. */
export function tintOf(item) {
  return (CATEGORY_STYLE[item.category] || CATEGORY_STYLE.system).tint;
}

const groupOf = (category) => CATEGORY_GROUP.get(category) || "system";

/**
 * Chỉ giữ các đích sâu, có ý nghĩa trong khu vực thành viên.
 *
 * Những URL chung như `/member` từng làm một lần chạm vào thông báo tự đổi tab
 * về màn hình mặc định. URL ngoài origin hoặc route cũ cũng không được phép
 * điều hướng từ inbox.
 */
function notificationDestination(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const raw = rawUrl.trim();
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "";

  try {
    const parsed = new URL(raw, "https://hugo.local");
    // Thông báo cũ trong DB còn ghi /member/utilities/<app>.
    const pathname = parsed.pathname.replace(/\/+$/, "").replace(/^\/member\/utilities\//, "/member/") || "/";

    const isMeaningfulMemberRoute = (
      pathname === "/member/account"
      || hasAppModule(pathname.split("/")[2])
    );

    if (!isMeaningfulMemberRoute) return "";
    return `${pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "";
  }
}

/** Một thông báo từ DB → hình dạng dùng để vẽ. */
function fromNotification(n) {
  return {
    key: `n:${n._id}`,
    id: n._id,
    source: "notification",
    at: n.createdAt,
    title: n.title,
    message: n.message || "",
    category: n.category || "system",
    // App phát sinh (id trong packages/shared/appRegistry.js). Tên hiển thị KHÔNG dựng ở
    // đây: nó phụ thuộc ngôn ngữ đang chọn, nên phải tra bằng `t()` lúc vẽ.
    appId: n.appId || "",
    group: groupOf(n.category),
    icon: CATEGORY_ICON[n.category] || "notifications",
    actionUrl: notificationDestination(n.actionUrl),
    read: Boolean(n.read),
    dismissible: true,
  };
}

/** Danh sách để vẽ, mới nhất lên đầu. */
export function buildFeed(notifications = []) {
  return notifications
    .map(fromNotification)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

const DAY_MS = 86_400_000;

/** Nhãn ngày: hôm nay / hôm qua / trong tuần / cũ hơn. */
function dayBucket(at, now = new Date()) {
  const value = new Date(at);
  if (Number.isNaN(value.getTime())) return "earlier";
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfDay = new Date(value);
  startOfDay.setHours(0, 0, 0, 0);
  const diff = Math.round((startOfToday.getTime() - startOfDay.getTime()) / DAY_MS);
  if (diff <= 0) return "today";
  if (diff === 1) return "yesterday";
  if (diff <= 7) return "this_week";
  return "earlier";
}

/**
 * Chia danh sách thành các khối theo ngày, giữ nguyên thứ tự đã sắp.
 * `labels` do nơi gọi dịch sẵn — model không giữ chữ của bất kỳ ngôn ngữ nào.
 */
export function groupByDay(items, now = new Date(), labels = {}) {
  const out = [];
  for (const item of items) {
    const bucket = dayBucket(item.at, now);
    const last = out[out.length - 1];
    if (last?.bucket === bucket) last.items.push(item);
    else out.push({ bucket, label: labels[bucket] || bucket, items: [item] });
  }
  return out;
}

/** Thời gian tương đối, ngắn gọn. */
export function timeAgo(at, now = new Date(), language = "vi") {
  const value = new Date(at);
  if (Number.isNaN(value.getTime())) return "";
  const seconds = Math.max(0, (now.getTime() - value.getTime()) / 1000);
  const locale = localeForLanguage(language);
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  if (seconds < 60) return relative.format(0, "second");
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return relative.format(-minutes, "minute");
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return relative.format(-hours, "hour");
  }
  if (seconds < 604800) {
    const days = Math.floor(seconds / 86400);
    return relative.format(-days, "day");
  }
  return value.toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
  });
}
