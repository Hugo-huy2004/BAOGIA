/**
 * Nguồn DUY NHẤT cho ba kiểu website — phần KHÔNG dịch.
 *
 * Câu chữ nằm trong `servicePkg.items.<id>` của translation.json (vi/en/zh, cùng khoá).
 * Trang riêng: /web/<slug>.
 *
 * TÊN GÓI KHÔNG DỊCH. Hugo One / Hugo Story / Hugo Flow+ giữ
 * nguyên ở mọi ngôn ngữ, như cách Apple giữ iPhone và MacBook Air.
 *
 * `accent`/`accentDark` là màu nhận diện (nền sáng / nền tối), `gradient` là
 * cặp màu tô cho HẬU TỐ tên gói. Chỉ `PackageName` được đọc ba giá trị này —
 * đừng viết mã màu vào JSX, nếu không mỗi trang sẽ trôi một kiểu.
 *
 * Hugo Studio KHÔNG bán tên miền và KHÔNG bán hạ tầng lưu trữ / cơ sở dữ liệu.
 * Khách tự đứng tên mua. Trang công khai chỉ GIỚI THIỆU: không giá, không đặt
 * mua, không thanh toán (user chốt 22/12/2026, chưa khai báo Bộ Công Thương).
 *
 * TUYỆT ĐỐI không viết câu so sánh giá hay chất lượng với bên cung cấp khác
 * ("agency báo X", "rẻ hơn Y"): khoản 10 Điều 8 Luật Quảng cáo 2012 cấm so
 * sánh trực tiếp, mức phạt với cá nhân là 40 – 60 triệu. Nói về mình thôi.
 * Và không nhắc tới thuế ở bất kỳ đâu — phần đó chủ dịch vụ tự xử lý.
 */

export const servicePackages = [
  {
    id: "hugo-one",
    slug: "one",
    name: "Hugo One",
    accent: "#0E9E96",
    accentDark: "#3FD9CE",
    gradient: ["#17EAD9", "#2F8FE0"],
  },
  {
    id: "hugo-story",
    slug: "story",
    name: "Hugo Story",
    accent: "#4257D6",
    accentDark: "#8CA0FF",
    gradient: ["#6078EA", "#A76CF2"],
  },
  {
    id: "hugo-flow-plus",
    slug: "flow",
    name: "Hugo Flow+",
    accent: "#C2571F",
    accentDark: "#FF9B62",
    gradient: ["#FFB05C", "#E3553D"],
  },
];

export function findServicePackage(slug) {
  return servicePackages.find((pkg) => pkg.slug === slug || pkg.id === slug);
}

