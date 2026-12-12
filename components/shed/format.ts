/* =====================================================================
   Small formatting helpers shared across pages.
   ===================================================================== */

/* ---------- language-aware uppercase ---------- */

export type Lang = "tr" | "en";

const TR_CHARS = /[çğıöşüÇĞİÖŞÜ]/;
const NON_TR_LETTERS = /[qwxßäëÿ]/i;
// Short, unambiguous English function words (no Turkish homographs like "on", "an", "it").
const EN_WORDS =
  /\b(the|of|and|a|by|is|are|do|does|they|we|you|in|for|with|to|my|your|our|their|how|what|why|when|who|this|that|well|from|about)\b/i;

/**
 * Guess whether a title is Turkish or not. Turkish is the default; a title
 * without Turkish letters that contains English words or letters Turkish
 * doesn't use is treated as English. Editors can override with the post's
 * `language` field in Sanity.
 */
export function detectLang(text?: string | null, override?: string | null): Lang {
  if (override === "en" || override === "tr") return override;
  if (!text) return "tr";
  if (TR_CHARS.test(text)) return "tr";
  if (NON_TR_LETTERS.test(text) || EN_WORDS.test(text)) return "en";
  return "tr";
}

/** Uppercase with the right rules (Turkish i → İ, English i → I). */
export function upTitle(text?: string | null, override?: string | null): string {
  if (!text) return "";
  return detectLang(text, override) === "tr" ? text.toLocaleUpperCase("tr-TR") : text.toUpperCase();
}

/* ---------- writers ---------- */

export const GENERIC_AUTHORS = ["mavi dalga dergi", "mavi dalga", "zaferemre test"];

/** "Selin Tıraş" → "selin-tiras" (also folds Turkish letters). */
export function slugify(name: string): string {
  const map: Record<string, string> = { ı: "i", İ: "i", ş: "s", Ş: "s", ğ: "g", Ğ: "g", ü: "u", Ü: "u", ö: "o", Ö: "o", ç: "c", Ç: "c" };
  return name
    .trim()
    .replace(/[ıİşŞğĞüÜöÖçÇ]/g, (c) => map[c] || c)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const cleanName = (n: string) =>
  n
    .replace(/\(.*?\)/g, "") // "(Marmara Tıp'25)"
    .replace(/^(?:\S+\s+)?\S*(?:ımız|imiz|umuz|ümüz)(?:dan|den)?\s+/i, "") // "Baş editörümüz …", "Düzenli yazarlarımızdan …"
    .replace(/\s+/g, " ")
    .trim();

// affiliations such as "Marmara Tıp'25" are not writers
const AFFILIATION = /\b(marmara|tıp|tip|diş|dis|fakülte|üniversite)\b|['’]\d{2}\b/i;

const looksLikeName = (n: string) => {
  const words = n.split(" ").filter(Boolean);
  return (
    words.length >= 1 && words.length <= 5 && /^[A-ZÇĞİÖŞÜ]/.test(n) && n.length <= 60 && !AFFILIATION.test(n)
  );
};

/**
 * Most posts are attached to the generic "Mavi Dalga Dergi" author and name
 * the real writer in the description ("İdil Dokuz yazdı."). Pull those names out.
 */
export function writersFromDescription(desc?: string | null): string[] {
  if (!desc) return [];
  const d = desc.trim();
  let raw: string | null = null;

  const yazdi = d.match(/(?:^|[.!?…]\s+)([^.!?…]+?)\s+yazdı(?:[.!?…]|\s*$)/i);
  if (yazdi) raw = yazdi[1];
  if (!raw) {
    const by = d.match(/^by\s+(?:our\s+\w+\s+)?(.+?)\.?$/i);
    if (by) raw = by[1];
  }
  if (!raw) {
    const kalem = d.match(/^(.+?)['’](?:ın|in|un|ün|nın|nin|nun|nün)\s+kaleminden/i);
    if (kalem) raw = kalem[1];
  }
  if (!raw) return [];

  return raw
    .split(/\s*(?:&|,|\bve\b|\band\b)\s*/i)
    .map(cleanName)
    .filter(looksLikeName);
}

export type Writer = { name: string; slug: string };

/** The writers to credit for a post: its real author, else names from the description. */
export function writersFor(post: {
  author?: { name?: string | null; slug?: { current?: string } | string | null } | null;
  authorName?: string | null;
  description?: string | null;
}): Writer[] {
  const authorName = (post.author?.name || post.authorName || "").trim();
  if (authorName && !GENERIC_AUTHORS.includes(authorName.toLocaleLowerCase("tr-TR"))) {
    return [{ name: authorName, slug: slugify(authorName) }];
  }
  return writersFromDescription(post.description).map((name) => ({ name, slug: slugify(name) }));
}

export const writerNames = (ws: Writer[], fallback = "Mavi Dalga Dergi") =>
  ws.length ? ws.map((w) => w.name).join(" & ") : fallback;

/* ---------- images ---------- */

const isSanity = (url?: string | null) => !!url && url.includes("cdn.sanity.io");

/** Resize a Sanity CDN image URL (keeps other URLs untouched). */
export function sanityImg(url: string | null | undefined, w: number, h?: number): string | null {
  if (!url) return null;
  if (!isSanity(url)) return url;
  const base = url.split("?")[0];
  const q = new URLSearchParams({ w: String(w), auto: "format", q: "78", fit: h ? "crop" : "max" });
  if (h) q.set("h", String(h));
  return `${base}?${q.toString()}`;
}

/** srcset for a Sanity image at a few widths. */
export function sanitySrcSet(url: string | null | undefined, widths = [480, 800, 1200, 1600]): string | undefined {
  if (!isSanity(url)) return undefined;
  return widths.map((w) => `${sanityImg(url, w)} ${w}w`).join(", ");
}

/** 1200×630 JPEG for link previews (some crawlers don't render WebP). */
export function sanityShareImg(url: string | null | undefined): string | null {
  if (!url) return null;
  if (!isSanity(url)) return url;
  return `${url.split("?")[0]}?w=1200&h=630&fit=crop&fm=jpg&q=82`;
}
