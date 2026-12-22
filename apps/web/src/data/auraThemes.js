// Public frontend entrypoint. The actual catalog lives in shared/ so the
// gallery and the API always agree on ids.
export {
  AURA_THEMES,
  auraThemeTranslationKey,
  getAuraTheme,
  isAuraThemeId,
  resolveActivePortalTheme,
} from "../../../../packages/shared/auraThemes";
