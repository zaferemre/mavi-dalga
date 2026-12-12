import { upTR } from "../shed/nav";

export const FALLBACK_THUMB = "/default-thumbnail.jpeg";

/** "Mavi Dalga - 14 Mart 2008.pdf" -> { full, title, excerpt, year } */
export function parseIssue(rawName = "") {
  const full = rawName.replace(/\.pdf$/i, "").trim();
  const parts = full.split(/\s+[-–—]\s+/);
  const title = parts[0] || full;
  const excerpt = parts.slice(1).join(" — ");
  const years = full.match(/\b(19|20)\d{2}\b/g);
  return {
    full,
    title: upTR(title),
    excerpt,
    display: upTR(parts.join(" — ")),
    // index row label: the distinctive part ("14 MART 2008"), title moves to a pill
    short: upTR(excerpt || title),
    year: years ? years[years.length - 1] : null,
  };
}

/**
 * Drive thumbnails answer with `Cross-Origin-Resource-Policy: same-site`, so a
 * plain <img src="drive.google.com/..."> is blocked by the browser. Route remote
 * thumbnails through Next's image optimizer (drive.google.com is whitelisted in
 * next.config) exactly like the old next/image code did.
 */
export function thumbSrc(url, width = 828) {
  if (!url) return FALLBACK_THUMB;
  if (!/^https?:\/\//.test(url)) return url;
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
}
