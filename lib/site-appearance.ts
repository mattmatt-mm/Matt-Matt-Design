export const TYPEFACE_STORAGE_KEY = "mmd-site-typeface-v1";
export const THEME_STORAGE_KEY = "mmd-site-theme-v1";
export const TEXT_COLOR_STORAGE_KEY = "mmd-site-text-color-v1";
export const THEME_COLOR_META_ID = "site-theme-color";
export const SYSTEM_LIGHT_THEME_COLOR_META_ID = "site-system-light-theme-color";
export const THEME_COLORS = { light: "#FAFCFD", dark: "#12110F" } as const;
const CLASSIC_LIGHT_COLOR = "#FDFDFC";

export function syncThemeColor() {
  const { siteTheme, siteTextColor } = document.documentElement.dataset;
  const lightColor = siteTextColor === "classic" ? CLASSIC_LIGHT_COLOR : THEME_COLORS.light;
  const systemLight = document.querySelector<HTMLMetaElement>(`#${SYSTEM_LIGHT_THEME_COLOR_META_ID}`);
  if (systemLight) systemLight.content = lightColor;
  const override = document.querySelector<HTMLMetaElement>(`#${THEME_COLOR_META_ID}`);
  if (override) {
    override.content = siteTheme === "dark" ? THEME_COLORS.dark : lightColor;
    override.media = siteTheme ? "all" : "not all";
  }
}

// Restore browser preferences before paint while keeping routes static.
export const restoreAppearance = `try {
  const { dataset } = document.documentElement;
  if (localStorage.getItem(${JSON.stringify(TYPEFACE_STORAGE_KEY)}) === "helvetica") {
    dataset.siteTypeface = "helvetica";
  }
  const textColor = localStorage.getItem(${JSON.stringify(TEXT_COLOR_STORAGE_KEY)});
  if (textColor === "slate" || textColor === "classic") {
    dataset.siteTextColor = textColor;
  }
  const lightColor = textColor === "classic" ? ${JSON.stringify(CLASSIC_LIGHT_COLOR)} : ${JSON.stringify(THEME_COLORS.light)};
  const systemLight = document.getElementById(${JSON.stringify(SYSTEM_LIGHT_THEME_COLOR_META_ID)});
  if (systemLight) systemLight.content = lightColor;
  const theme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
  if (theme === "light" || theme === "auto") {
    if (theme === "auto") delete dataset.siteTheme;
    else dataset.siteTheme = theme;
    const themeColor = document.getElementById(${JSON.stringify(THEME_COLOR_META_ID)});
    if (themeColor) {
      if (theme === "auto") themeColor.media = "not all";
      else themeColor.content = lightColor;
    }
  }
} catch {}`;
