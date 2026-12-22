// App names are product UI, not internal identifiers. Keep stable IDs in code
// and localize every user-facing name/description from this single catalog so
// Home, Library, Spotlight and Hugo Store cannot drift into different languages.

const catalog = (entries) => Object.fromEntries(entries.map(([id, title, description]) => [
  id,
  { title, description },
]));

export const MEMBER_APP_TRANSLATIONS = {
  vi: {
    home: { recent: "Gần đây", greeting: { morning: "Chào buổi sáng", afternoon: "Chào buổi chiều", evening: "Chào buổi tối", night: "Khuya rồi" } },
    categories: { all: "Tất cả", education: "Học tập", wellness: "Sức khỏe", tools: "Công cụ", entertainment: "Giải trí" },
    badges: { hot: "NỔI BẬT", new: "MỚI", join: "THAM GIA", ai: "AI", lofi: "LOFI", free: "MIỄN PHÍ", utility: "TIỆN ÍCH", games: "TRÒ CHƠI", focus: "TẬP TRUNG", system: "HỆ THỐNG", store: "CỬA HÀNG", game: "TRÒ CHƠI" },
    catalog: catalog([
      ["bio", "Danh Thiếp", "Hồ sơ cá nhân và các liên kết trên trang Bio"],
      ["eduhugo", "Edu Hugo", "Cổng chuyển tiếp từ HugoCoding sang Education Hugo"],
      ["qrhugo", "API-m", "Quản lý API của QR Hugo và Link Hugo: key, lượt gọi, thống kê, nhật ký"],
      ["aura", "Chuyên Chú", "Chuyên chú theo pháp Pomodoro cùng âm thanh môi trường"],
    ]),
  },
  en: {
    home: { recent: "Recent", greeting: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", night: "Up late" } },
    categories: { all: "All", education: "Learning", wellness: "Wellness", tools: "Tools", entertainment: "Entertainment" },
    badges: { hot: "HOT", new: "NEW", join: "JOIN", ai: "AI", lofi: "LOFI", free: "FREE", utility: "UTILITY", games: "GAMES", focus: "FOCUS", system: "SYSTEM", store: "STORE", game: "GAME" },
    catalog: catalog([
      ["bio", "Bio", "Personal profile and Bio link"],
      ["eduhugo", "Edu Hugo", "Continue from HugoCoding to Education Hugo"],
      ["qrhugo", "API-m", "Manage QR Hugo and Link Hugo APIs: key, calls, stats and logs"],
      ["aura", "Focus", "Pomodoro focus and ambient sound"],
    ]),
  },
  zh: {
    home: { recent: "最近使用", greeting: { morning: "早上好", afternoon: "下午好", evening: "晚上好", night: "夜深了" } },
    categories: { all: "全部", education: "学习", wellness: "身心健康", tools: "工具", entertainment: "娱乐" },
    badges: { hot: "热门", new: "新品", join: "加入", ai: "AI", lofi: "LOFI", free: "免费", utility: "工具", games: "游戏", focus: "专注", system: "系统", store: "商店", game: "游戏" },
    catalog: catalog([
      ["bio", "个人页", "个人资料与 Bio 链接"],
      ["eduhugo", "Edu Hugo", "从 HugoCoding 前往 Education Hugo"],
      ["qrhugo", "API-m", "管理 QR Hugo 与 Link Hugo 的 API：密钥、调用量、统计、日志"],
      ["aura", "专注", "番茄钟专注与环境音"],
    ]),
  },
};
