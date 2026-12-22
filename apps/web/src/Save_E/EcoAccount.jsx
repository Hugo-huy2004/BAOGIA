import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getMemberSession, clearMemberSession } from "../services/api/core/authSession";
import { notify } from "../lib/notify";
import memberService from "../services/classes/MemberService";
// Đuôi .jsx tường minh: macOS không phân biệt hoa/thường nên "./EcoRadio" bắt
// trúng ecoRadio.js (file helper) trước — build đứt vì file đó không có default export.
import EcoRadio from "./EcoRadio";

// Thẻ thành viên, thông tin và cài đặt trên MỘT trang, một lượt gọi khi mở.
export default function EcoAccount() {
  const { t } = useTranslation();
  const session = getMemberSession();
  const [bio, setBio] = useState(null);
  const [info, setInfo] = useState({ displayName: "", phone: "", school: "" });
  const [savingInfo, setSavingInfo] = useState(false);

  // Lấy MỘT lượt lúc mở trang. Không polling, không refetch khi quay lại tab.
  useEffect(() => {
    let alive = true;
    if (!session?.email) return undefined;
    memberService.getMemberBio(session.email, session.displayName || "")
      .then((data) => {
        if (!alive || !data) return;
        setBio(data);
        setInfo({
          displayName: data.displayName || session.displayName || "",
          phone: data.phone || "",
          school: data.school || "",
        });
      })
      .catch(() => { /* không lấy được hồ sơ thì phần dưới vẫn dùng bình thường */ });
    return () => { alive = false; };
  }, [session?.email, session?.displayName]);

  const saveInfo = async (event) => {
    event.preventDefault();
    if (!bio?._id) {
      notify.error("Chưa tải được hồ sơ. Mở lại trang rồi thử tiếp.");
      return;
    }
    if (!info.displayName.trim()) {
      notify.error("Tên hiển thị không được để trống.");
      return;
    }
    setSavingInfo(true);
    try {
      await memberService.updateMemberBio(bio._id, {
        displayName: info.displayName.trim(),
        phone: info.phone.trim(),
        school: info.school.trim(),
      });
      notify.success("Đã lưu thông tin.");
    } catch (error) {
      notify.error(error.message || "Lưu thông tin không thành công.");
    } finally {
      setSavingInfo(false);
    }
  };

  const logout = () => {
    clearMemberSession();
    window.location.href = "/login";
  };

  return (
    <>
      {/* ── Thẻ thành viên ── */}
      <section className="save-e-section" aria-labelledby="eco-card">
        <h2 id="eco-card">{t("saveE.account.theThanhVien")}</h2>
        <div className="save-e-membercard">
          <p className="save-e-name">{info.displayName || session?.displayName || t("saveE.account.thanhVienHugo")}</p>
          <small>{session?.email}</small>
        </div>
      </section>

      {/* ── Sửa thông tin ── */}
      <section className="save-e-section" aria-labelledby="eco-info">
        <h2 id="eco-info">{t("saveE.account.thongTinCaNhan")}</h2>
        <form className="save-e-card" onSubmit={saveInfo}>
          <label className="save-e-field">
            <span>{t("saveE.account.tenHienThi")}</span>
            <input
              type="text"
              autoComplete="name"
              value={info.displayName}
              onChange={(event) => setInfo({ ...info, displayName: event.target.value })}
            />
          </label>
          <label className="save-e-field">
            <span>{t("saveE.account.soDienThoai")}</span>
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={info.phone}
              onChange={(event) => setInfo({ ...info, phone: event.target.value })}
            />
          </label>
          <label className="save-e-field">
            <span>{t("saveE.account.truongDonVi")}</span>
            <input
              type="text"
              value={info.school}
              onChange={(event) => setInfo({ ...info, school: event.target.value })}
            />
          </label>
          <button type="submit" className="save-e-btn save-e-btn--wide" disabled={savingInfo || !bio?._id}>
            {savingInfo ? t("saveE.account.dangLuu") : t("saveE.account.luuThongTin")}
          </button>
          <p className="save-e-note">
            {t("saveE.account.anhDaiDienAnh")}
          </p>
        </form>
      </section>

      <EcoRadio />

      {/* ── Cài đặt cơ bản ── */}
      <section className="save-e-section" aria-labelledby="eco-settings">
        <h2 id="eco-settings">{t("saveE.account.caiDat")}</h2>
        <div className="save-e-card">
          <div className="save-e-row">
            <div>
              <strong>{t("saveE.account.dangXuat")}</strong>
              <small>{session?.email}</small>
            </div>
            <button type="button" className="save-e-btn save-e-btn--plain" onClick={logout}>
              {t("saveE.account.dangXuat")}
            </button>
          </div>
        </div>
        <p className="save-e-note">
          {t("saveE.account.batTatVaMuc")}
        </p>
      </section>
    </>
  );
}
