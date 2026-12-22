import { useTranslation } from "react-i18next";
import { findServicePackage } from "../data/servicePackages";
import { PACKAGE_ICONS, SHARED_ICONS } from "../data/serviceIcons";

/**
 * Chữ nghĩa của các gói dịch vụ, lấy theo ngôn ngữ đang chọn.
 *
 * `apps/web/src/data/servicePackages.js` chỉ còn giữ phần KHÔNG dịch: mã gói, đường
 * dẫn, màu nhận diện, tên gói. Toàn bộ câu chữ nằm trong `servicePkg.*` của
 * translation.json (vi/en/zh) — sửa lời thì sửa ở đó, ba ngôn ngữ cùng khoá.
 *
 * "Mã nguồn viết tay 100%" luôn đứng đầu mục Gói bao gồm của mọi gói.
 */

const OBJ = { returnObjects: true };

export function useServiceCopy(idOrSlug) {
  const { t } = useTranslation();
  const pkg = findServicePackage(idOrSlug);
  if (!pkg) return null;

  const base = `servicePkg.items.${pkg.id}`;
  const icons = PACKAGE_ICONS[pkg.id] || { audience: [], includes: [], warranty: [] };

  return {
    ...pkg,
    title: t(`${base}.title`),
    lede: t(`${base}.lede`),
    seo: t(`${base}.seo`, OBJ),
    audience: t(`${base}.audience`, OBJ),
    includes: [t("servicePkg.handCoded", OBJ), ...t(`${base}.includes`, OBJ), ...t("servicePkg.includesTail", OBJ)],
    excludes: t("servicePkg.excludes", OBJ),
    warranty: t(`${base}.warranty`, OBJ),
    faq: t(`${base}.faq`, OBJ),
    // Icon ghép theo chỉ số, đúng thứ tự đã ghép chữ ở trên.
    icons: {
      audience: icons.audience,
      includes: [SHARED_ICONS.handCoded, ...icons.includes, ...SHARED_ICONS.includesTail],
      excludes: SHARED_ICONS.excludes,
      warranty: icons.warranty,
    },
  };
}

/** Phần dùng chung cho mọi gói: điều kiện bảo hành, bảng so sánh, số liệu. */
export function useSharedServiceCopy() {
  const { t } = useTranslation();
  return {
    warrantyTerms: t("servicePkg.warrantyTerms", OBJ),
    warrantyExclusions: t("servicePkg.warrantyExclusions", OBJ),
    compare: t("servicePkg.compare", OBJ),
    stats: t("servicePkg.stats", OBJ),
  };
}
