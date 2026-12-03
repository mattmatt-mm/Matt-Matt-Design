export const V2_ROOT = "/v2";
export const SITE_VERSION_COOKIE = "mmd-site-version";

const sections = new Set(["browse", "components", "fun", "lets-work", "tour", "work", "writing"]);

export function isV2Path(path: string) {
  return path === V2_ROOT || path.startsWith(`${V2_ROOT}/`);
}

export function originalPathname(path: string) {
  return isV2Path(path) ? path.slice(V2_ROOT.length) || "/" : path;
}

export function v2Href(href: string) {
  const path = href.split(/[?#]/, 1)[0];
  if (path === "/") return V2_ROOT + href.slice(1);
  return path.startsWith("/") && sections.has(path.split("/")[1]) ? V2_ROOT + href : href;
}
