"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SelectMenu } from "@/components/SelectMenu";
import {
  syncThemeColor,
  TEXT_COLOR_STORAGE_KEY,
  THEME_STORAGE_KEY,
  TYPEFACE_STORAGE_KEY,
} from "@/lib/site-appearance";
import { isV2Path, originalPathname, SITE_VERSION_COOKIE, v2Href } from "@/lib/site-version";

const typefaces = [
  { value: "allo", label: "Allo", className: "font-site-allo" },
  { value: "helvetica", label: "Helvetica Neue", className: "font-site-helvetica" },
] as const;

const themes = [
  { value: "auto", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const textColors = [
  { value: "default", label: "Default" },
  { value: "slate", label: "Soft slate" },
  { value: "classic", label: "Classic" },
] as const;

const versions = [
  { value: "original", label: "Original" },
  { value: "v2", label: "V2" },
] as const;

type Typeface = (typeof typefaces)[number]["value"];
type Theme = (typeof themes)[number]["value"];
type TextColor = (typeof textColors)[number]["value"];
type SiteVersion = (typeof versions)[number]["value"];
const VERSION_MAX_AGE = 60 * 60 * 24 * 365;

function savePreference(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // The current page can still apply preferences when storage is unavailable.
  }
}

export function AppearanceSettings() {
  const pathname = usePathname();
  const router = useRouter();
  const [savedVersion, setSavedVersion] = useState<SiteVersion | null>(null);
  const version = savedVersion ?? (isV2Path(pathname) ? "v2" : "original");
  const [typeface, setTypeface] = useState<Typeface>("allo");
  const [theme, setTheme] = useState<Theme>("dark");
  const [textColor, setTextColor] = useState<TextColor>("default");

  useEffect(() => {
    const { siteTypeface, siteTheme, siteTextColor } = document.documentElement.dataset;
    if (siteTypeface === "helvetica") setTypeface(siteTypeface);
    if (siteTheme === "light") setTheme("light");
    if (siteTheme === undefined) setTheme("auto");
    if (siteTextColor === "slate" || siteTextColor === "classic") setTextColor(siteTextColor);

    const prefix = `${SITE_VERSION_COOKIE}=`;
    const saved = document.cookie.split(";").map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(prefix))?.slice(prefix.length);
    if (saved === "original" || saved === "v2") setSavedVersion(saved);
  }, []);

  function selectTypeface(value: Typeface) {
    const { dataset } = document.documentElement;
    if (value === "helvetica") dataset.siteTypeface = value;
    else delete dataset.siteTypeface;
    setTypeface(value);
    savePreference(TYPEFACE_STORAGE_KEY, value === "allo" ? null : value);
  }

  function selectTheme(value: Theme) {
    const { dataset } = document.documentElement;
    if (value === "auto") delete dataset.siteTheme;
    else dataset.siteTheme = value;

    syncThemeColor();
    setTheme(value);
    savePreference(THEME_STORAGE_KEY, value === "dark" ? null : value);
  }

  function selectTextColor(value: TextColor) {
    const { dataset } = document.documentElement;
    if (value === "default") delete dataset.siteTextColor;
    else dataset.siteTextColor = value;
    syncThemeColor();
    setTextColor(value);
    savePreference(TEXT_COLOR_STORAGE_KEY, value === "default" ? null : value);
  }

  function selectVersion(value: SiteVersion) {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${SITE_VERSION_COOKIE}=${value}; Path=/; Max-Age=${VERSION_MAX_AGE}; SameSite=Lax${secure}`;
    setSavedVersion(value);

    const href = value === "v2" ? v2Href(pathname) : originalPathname(pathname);
    if (href !== pathname) router.push(href);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <span>Typeface</span>
        <div className="w-48 min-w-0">
          <SelectMenu label="Typeface" options={typefaces} value={typeface} onChange={selectTypeface} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <span>Theme</span>
        <div className="w-48 min-w-0">
          <SelectMenu label="Theme" options={themes} value={theme} onChange={selectTheme} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <span>Text color</span>
        <div className="w-48 min-w-0">
          <SelectMenu label="Text color" options={textColors} value={textColor} onChange={selectTextColor} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span>Site version</span>
        <div className="w-48 min-w-0">
          <SelectMenu
            label="Site version"
            options={versions}
            value={version}
            onChange={selectVersion}
          />
        </div>
      </div>
    </div>
  );
}
