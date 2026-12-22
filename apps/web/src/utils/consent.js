import { isMemberAuthenticated } from "../services/api/core/authSession";

// Lựa chọn cookie của khách: "all" (thêm đếm lượt xem, báo lỗi) hoặc "needed".
const KEY = "hugo:consent";

export function readConsent() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function saveConsent(choice) {
  try { localStorage.setItem(KEY, choice); } catch { /* chế độ riêng tư: hỏi lại lần sau */ }
  window.dispatchEvent(new CustomEvent("hugo:consent"));
}

/** Đã chọn thì theo lựa chọn; chưa chọn thì chỉ thành viên đã đăng nhập (đã đọc chính sách) được đo. */
export function mayMeasure() {
  const choice = readConsent();
  return choice ? choice === "all" : isMemberAuthenticated();
}
