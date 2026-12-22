import { useTranslation } from "react-i18next";
import ThemeGallery from "../ThemeGallery";
import {
  auraThemeTranslationKey,
  resolveActivePortalTheme,
} from "../../../data/auraThemes";
import { setPortalTheme } from "../../../services/api/modules/portalThemeApi";
import {
  clearPendingPortalThemeSync,
  setPendingPortalThemeSync,
  setPortalThemePreference,
} from "../../../utils/portalThemePreference";

export default function AccountThemeSheet({ bio, showToast, onBioUpdate }) {
  const { t } = useTranslation();

  const activeThemeId = resolveActivePortalTheme(bio);
  const themeSubject = bio?._id || bio?.email;
  const remoteThemeApiSupported = bio?.__portalThemeApiSupported === true;

  const applyLocalTheme = (themeId) => {
    setPortalThemePreference(themeSubject, themeId);
    onBioUpdate?.({ activePortalTheme: themeId, activeAuraTheme: themeId });
  };

  const applyTheme = async (themeId) => {
    if (!bio?.email) return;
    // Theme is cosmetic and remains usable with an older API deployment. The
    // server is only called after bootstrap explicitly advertises the new
    // activePortalTheme field, preventing the legacy endpoint's 400 loop.
    applyLocalTheme(themeId);
    if (!remoteThemeApiSupported) {
      showToast?.(t("aura.toastSelectSuccess", {
        name: t(auraThemeTranslationKey(themeId, "Name")),
      }), "success");
      return true;
    }
    const result = await setPortalTheme(themeId);
    if (!result.ok) {
      // Theme selection is cosmetic. Keep the member-scoped local choice and
      // queue it for later sync instead of reverting or rejecting the click.
      setPendingPortalThemeSync(themeSubject, themeId);
      showToast?.(t("aura.toastSavedLocally"), "success");
      return true;
    }
    clearPendingPortalThemeSync(themeSubject);
    onBioUpdate?.(result.data.bio || { activePortalTheme: themeId, activeAuraTheme: themeId });
    showToast?.(t("aura.toastSelectSuccess", {
      name: t(auraThemeTranslationKey(themeId, "Name")),
    }), "success");
    return true;
  };

  return (
      <ThemeGallery
        activeThemeId={activeThemeId}
        onApply={applyTheme}
      />
  );
}
