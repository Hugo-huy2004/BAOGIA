/**
 * Bảng so sánh bốn gói — PHẦN KHÔNG DỊCH.
 *
 * Nguyên tắc: MỖI HÀNG LÀ MỘT CÂU HỎI KHÁCH THẬT SỰ HỎI, mỗi ô là câu trả lời
 * bằng thứ khách cầm về được. Không liệt kê tính năng kỹ thuật ("tích hợp
 * API", "responsive", "đa ngôn ngữ") — người sắp trả tiền không chọn gói bằng
 * những chữ đó, và một hàng mà bốn cột giống hệt nhau thì không giúp ai quyết
 * định cả, chỉ làm bảng dài ra. Vì vậy hầu hết ô là CHỮ chứ không phải dấu
 * tick: dấu tick nói "có", câu chữ nói "có cái gì".
 *
 * Icon và các ô "có / không" là SỰ THẬT VỀ SẢN PHẨM, không phải câu chữ, nên
 * chúng nằm ở đây chứ không nằm trong translation.json: bản dịch chỉ chứa câu chữ.
 *
 * Mỗi ô có hai phần: một KÝ HIỆU trạng thái (`marks[gói]`) và một câu chữ
 * (`servicePkg.compare.cells.<id>.<gói>`). Ký hiệu có hai trạng thái, để khách
 * lướt mắt một lượt là thấy hình dạng của gói trước khi đọc chữ:
 *
 *     true      → dấu tick   · có trong gói
 *     false     → dấu gạch   · không có
 *
 * Hàng nào là một con số thuần (thời gian, số trang) thì bỏ `marks`.
 *
 * Mọi câu trả lời phải truy ra được từ `includes` / `warranty` của gói. Bảng so sánh không phải chỗ hứa thêm.
 */

export const COMPARE_ROWS = [
  { id: "time", icon: "schedule" },
  { id: "pages", icon: "description" },
  { id: "live", icon: "public", marks: { "hugo-one": true, "hugo-story": true, "hugo-flow-plus": true } },
  { id: "found", icon: "search", marks: { "hugo-one": true, "hugo-story": true, "hugo-flow-plus": true } },
  { id: "contact", icon: "mail", marks: { "hugo-one": true, "hugo-story": true, "hugo-flow-plus": true } },
  { id: "selling", icon: "shopping_cart", marks: { "hugo-one": false, "hugo-story": false, "hugo-flow-plus": true } },
  { id: "selfEdit", icon: "edit_note", marks: { "hugo-one": true, "hugo-story": true, "hugo-flow-plus": true } },
  { id: "warranty", icon: "build", marks: { "hugo-one": true, "hugo-story": true, "hugo-flow-plus": true } },
];
