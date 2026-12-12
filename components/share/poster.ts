/* =====================================================================
   Share poster renderer — draws Mavi Dalga share cards on a canvas in
   the site's own design language (Inter Tight / Inter / Newsreader,
   pills, hairlines, the "mavi dalga." wordmark).
   ===================================================================== */

import qrcode from "qrcode-generator";

export type TemplateId = "manset" | "kapak" | "alinti" | "tipo";
export type FormatId = "story" | "post" | "square" | "wide";
export type PaletteId = "mavi" | "elektrik" | "murekkep" | "kagit" | "turuncu" | "gunes" | "buz" | "krem";

export const TEMPLATES: { id: TemplateId; label: string; hint: string }[] = [
  { id: "manset", label: "Manşet", hint: "Fotoğraf ve büyük başlık" },
  { id: "kapak", label: "Kapak", hint: "Dergi kapağı gibi" },
  { id: "alinti", label: "Alıntı", hint: "Yazıdan bir cümle" },
  { id: "tipo", label: "Tipografi", hint: "Sadece dev harfler" },
];

export const FORMATS: { id: FormatId; label: string; sub: string; W: number; H: number }[] = [
  { id: "story", label: "Hikâye", sub: "9:16", W: 1080, H: 1920 },
  { id: "post", label: "Gönderi", sub: "4:5", W: 1080, H: 1350 },
  { id: "square", label: "Kare", sub: "1:1", W: 1080, H: 1080 },
  { id: "wide", label: "Yatay", sub: "1.91:1", W: 1200, H: 630 },
];

export type Palette = { id: PaletteId; label: string; bg: string; fg: string; accent: string; dark: boolean };

export const PALETTES: Palette[] = [
  { id: "mavi", label: "Mavi", bg: "#0f00b0", fg: "#ffffff", accent: "#6ccaff", dark: true },
  { id: "elektrik", label: "Elektrik", bg: "#3b15eb", fg: "#fffbef", accent: "#ffc700", dark: true },
  { id: "murekkep", label: "Mürekkep", bg: "#1c1c1c", fg: "#ffffff", accent: "#ffc700", dark: true },
  { id: "kagit", label: "Kâğıt", bg: "#ffffff", fg: "#1c1c1c", accent: "#3b15eb", dark: false },
  { id: "turuncu", label: "Turuncu", bg: "#f48502", fg: "#1c1c1c", accent: "#ffffff", dark: false },
  { id: "gunes", label: "Güneş", bg: "#ffc700", fg: "#1c1c1c", accent: "#3b15eb", dark: false },
  { id: "buz", label: "Buz", bg: "#6ccaff", fg: "#0f00b0", accent: "#ffffff", dark: false },
  { id: "krem", label: "Krem", bg: "#fffbef", fg: "#3b15eb", accent: "#f48502", dark: false },
];

export type PosterData = {
  title: string; // already uppercased for display
  quote: string;
  writer: string; // "İdil Dokuz" (may be empty)
  date: string; // "27 Nisan 2021"
  category: string; // "BİLİM"
  url: string; // full permalink (QR)
  shortUrl: string; // "MAVIDALGA.ORG/MDBLOG"
};

export type PosterOptions = {
  template: TemplateId;
  format: FormatId;
  palette: PaletteId;
  showPhoto: boolean;
  showQr: boolean;
  showWriter: boolean;
};

export type Fonts = { display: string; sans: string; serif: string };

/* ---------- resources ---------- */

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

export function loadImage(src?: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((res) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => res(img);
        img.onerror = () => res(null);
        img.src = src;
      })
    );
  }
  return imageCache.get(src)!;
}

/** Site fonts (next/font names are hashed: read them from the CSS variables). */
export async function resolveFonts(): Promise<Fonts> {
  const css = getComputedStyle(document.documentElement);
  const pick = (v: string, fb: string) => css.getPropertyValue(v).trim() || fb;
  const fonts = {
    display: pick("--font-display", '"Inter Tight", sans-serif'),
    sans: pick("--font-sans", "Inter, sans-serif"),
    serif: pick("--font-serif", "Newsreader, serif"),
  };
  try {
    await Promise.all([
      document.fonts.load(`800 80px ${fonts.display}`, "ŞĞİÜÖÇ"),
      document.fonts.load(`600 40px ${fonts.sans}`, "ŞĞİÜÖÇ"),
      document.fonts.load(`500 40px ${fonts.sans}`, "ŞĞİÜÖÇ"),
      document.fonts.load(`300 40px ${fonts.serif}`, "şğıüöç"),
      document.fonts.load(`600 40px ${fonts.serif}`, "mavi dalga."),
    ]);
  } catch {}
  return fonts;
}

/** Where the interesting part of a photo is: centre of mass of edge energy, nudged up. */
const focalCache = new WeakMap<HTMLImageElement, { fx: number; fy: number }>();
function focalPoint(img: HTMLImageElement) {
  const hit = focalCache.get(img);
  if (hit) return hit;
  let result = { fx: 0.5, fy: 0.42 };
  try {
    const n = 48;
    const c = document.createElement("canvas");
    c.width = n;
    c.height = n;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data;
    const L = (x: number, y: number) => {
      const i = (y * n + x) * 4;
      return 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    };
    let sx = 0,
      sy = 0,
      sw = 0;
    for (let y = 1; y < n - 1; y++)
      for (let x = 1; x < n - 1; x++) {
        const e = Math.abs(L(x + 1, y) - L(x - 1, y)) + Math.abs(L(x, y + 1) - L(x, y - 1));
        const w = e * e;
        sx += x * w;
        sy += y * w;
        sw += w;
      }
    if (sw > 0) {
      const fx = sx / sw / n;
      const fy = sy / sw / n;
      // pull towards the centre a bit and up (faces/subjects sit high)
      result = { fx: 0.5 + (fx - 0.5) * 0.8, fy: 0.45 + (fy - 0.5) * 0.8 - 0.04 };
    }
  } catch {}
  focalCache.set(img, result);
  return result;
}

/* ---------- drawing helpers ---------- */

/** Readable text colour on a given fill. */
function inkOn(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.4 ? "#1c1c1c" : "#ffffff";
}

type Ctx = CanvasRenderingContext2D;

function setTracking(ctx: Ctx, em: number, size: number) {
  if ("letterSpacing" in ctx) (ctx as any).letterSpacing = `${em * size}px`;
}

function cover(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const { fx, fy } = focalPoint(img);
  const sR = img.width / img.height;
  const dR = w / h;
  let sW = img.width,
    sH = img.height;
  if (sR > dR) sW = img.height * dR;
  else sH = img.width / dR;
  const sX = Math.max(0, Math.min(img.width - sW, img.width * fx - sW / 2));
  const sY = Math.max(0, Math.min(img.height - sH, img.height * fy - sH / 2));
  ctx.drawImage(img, sX, sY, sW, sH, x, y, w, h);
}

function wrap(ctx: Ctx, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width <= maxW || !cur) cur = t;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * Largest font size (between min and max) at which `text` fits in the box.
 * Returns the lines and size; the last line is ellipsised if even `min` overflows.
 */
function fit(
  ctx: Ctx,
  text: string,
  font: (size: number) => string,
  box: { w: number; h: number },
  o: { min: number; max: number; lh: number; maxLines: number; tracking?: number }
) {
  let lo = o.min,
    hi = o.max,
    best: { size: number; lines: string[] } | null = null;
  for (let i = 0; i < 18; i++) {
    const size = (lo + hi) / 2;
    ctx.font = font(size);
    setTracking(ctx, o.tracking ?? 0, size);
    const lines = wrap(ctx, text, box.w);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const ok = lines.length <= o.maxLines && lines.length * size * o.lh <= box.h && widest <= box.w * 1.001;
    if (ok) {
      best = { size, lines };
      lo = size;
    } else hi = size;
  }
  if (!best) {
    const size = o.min;
    ctx.font = font(size);
    setTracking(ctx, o.tracking ?? 0, size);
    let lines = wrap(ctx, text, box.w);
    const maxL = Math.max(1, Math.min(o.maxLines, Math.floor(box.h / (size * o.lh))));
    if (lines.length > maxL) {
      lines = lines.slice(0, maxL);
      let last = lines[maxL - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > box.w) last = last.slice(0, -1);
      lines[maxL - 1] = `${last.replace(/[\s,.;:]+$/, "")}…`;
    }
    best = { size, lines };
  }
  return best;
}

function drawLines(ctx: Ctx, lines: string[], x: number, y: number, size: number, lh: number, align: CanvasTextAlign = "left") {
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  lines.forEach((l, i) => ctx.fillText(l, x, y + size * 0.82 + i * size * lh));
  return y + lines.length * size * lh;
}

function pill(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  o: { size: number; color?: string; fill?: string; stroke?: string; font: string; align?: "left" | "right" }
) {
  const color = o.color ?? (o.fill ? inkOn(o.fill) : "#1c1c1c");
  ctx.font = `600 ${o.size}px ${o.font}`;
  setTracking(ctx, 0.04, o.size);
  const tw = ctx.measureText(text).width;
  const padX = o.size * 0.62;
  const h = o.size * 1.75;
  const w = tw + padX * 2;
  const px = o.align === "right" ? x - w : x;
  ctx.beginPath();
  (ctx as any).roundRect ? (ctx as any).roundRect(px, y, w, h, h / 2) : ctx.rect(px, y, w, h);
  if (o.fill) {
    ctx.fillStyle = o.fill;
    ctx.fill();
  }
  if (o.stroke) {
    ctx.lineWidth = Math.max(1.5, o.size * 0.08);
    ctx.strokeStyle = o.stroke;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, px + padX, y + h / 2 + o.size * 0.04);
  setTracking(ctx, 0, o.size);
  return { w, h };
}

function wordmark(ctx: Ctx, x: number, y: number, size: number, color: string, fonts: Fonts, align: CanvasTextAlign = "left") {
  ctx.font = `600 ${size}px ${fonts.serif}`;
  setTracking(ctx, -0.045, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("mavi dalga.", x, y + size * 0.8);
  setTracking(ctx, 0, size);
}

function hairline(ctx: Ctx, x: number, y: number, w: number, color: string, s: number) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, Math.max(1, 2 * s));
}

/**
 * QR code on a rounded tile. Modules are solid squares with a 4-module quiet
 * zone (per spec) so every phone camera reads it reliably.
 */
function drawQr(ctx: Ctx, url: string, x: number, y: number, size: number, fg: string, bg: string) {
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const quiet = 4;
  const cell = size / (n + quiet * 2);
  ctx.beginPath();
  (ctx as any).roundRect ? (ctx as any).roundRect(x, y, size, size, size * 0.08) : ctx.rect(x, y, size, size);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  const ox = x + quiet * cell;
  const oy = y + quiet * cell;
  for (let row = 0; row < n; row++) {
    // merge horizontal runs into one rect: crisp edges, no hairline seams
    let col = 0;
    while (col < n) {
      if (!qr.isDark(row, col)) {
        col++;
        continue;
      }
      let end = col;
      while (end + 1 < n && qr.isDark(row, end + 1)) end++;
      ctx.fillRect(ox + col * cell, oy + row * cell, (end - col + 1) * cell, cell + 0.6);
      col = end + 1;
    }
  }
}

/** footer: writer + date on the left, link + QR on the right */
function footer(
  ctx: Ctx,
  d: PosterData,
  o: PosterOptions,
  p: Palette,
  fonts: Fonts,
  box: { x: number; y: number; w: number; s: number },
  colors: { fg: string; rule: string; qrFg: string; qrBg: string }
) {
  const { x, y, w, s } = box;
  const qrSize = o.showQr ? 170 * s : 0;
  hairline(ctx, x, y, w, colors.rule, s);
  const top = y + 26 * s;
  ctx.fillStyle = colors.fg;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  let ly = top;
  if (o.showWriter && d.writer) {
    ctx.font = `500 ${22 * s}px ${fonts.sans}`;
    setTracking(ctx, 0.06, 22 * s);
    ctx.globalAlpha = 0.75;
    ctx.fillText("YAZAN", x, ly + 20 * s);
    ctx.globalAlpha = 1;
    ctx.font = `600 ${38 * s}px ${fonts.sans}`;
    setTracking(ctx, -0.01, 38 * s);
    ctx.fillText(d.writer, x, ly + 66 * s, w - qrSize - 40 * s);
    ly += 82 * s;
  }
  ctx.font = `500 ${24 * s}px ${fonts.sans}`;
  setTracking(ctx, 0.06, 24 * s);
  ctx.globalAlpha = 0.85;
  const meta = [d.date, d.shortUrl].filter(Boolean).join("  ·  ");
  ctx.fillText(meta, x, ly + 36 * s, w - qrSize - 40 * s);
  ctx.globalAlpha = 1;
  setTracking(ctx, 0, 24 * s);
  if (o.showQr) drawQr(ctx, d.url, x + w - qrSize, top, qrSize, colors.qrFg, colors.qrBg);
  return top + Math.max(qrSize, ly - top + 50 * s);
}

/* ---------- main ---------- */

export async function renderPoster(
  canvas: HTMLCanvasElement,
  d: PosterData,
  o: PosterOptions,
  photoUrl: string | null,
  fonts: Fonts,
  scale = 1
) {
  const F = FORMATS.find((f) => f.id === o.format)!;
  const p = PALETTES.find((x) => x.id === o.palette)!;
  const W = F.W,
    H = F.H;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = "high";

  const img = o.showPhoto ? await loadImage(photoUrl) : null;
  const wide = o.format === "wide";
  const s = Math.min(W / 1080, H / 1080);
  const pad = (wide ? 48 : 64) * (wide ? 1 : s);
  const ruleColor = p.dark ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.35)";
  const qrColors = { qrFg: p.dark ? p.bg : p.fg, qrBg: p.dark ? "#ffffff" : p.bg === "#ffffff" ? "#f2f2f2" : "#ffffff" };
  const displayFont = (size: number) => `800 ${size}px ${fonts.display}`;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  /* ============ KAPAK: full-bleed cover ============ */
  if (o.template === "kapak") {
    if (img) cover(ctx, img, 0, 0, W, H);
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(0,0,0,.55)");
    shade.addColorStop(0.28, "rgba(0,0,0,0)");
    shade.addColorStop(0.5, "rgba(0,0,0,0.05)");
    shade.addColorStop(1, img ? "rgba(0,0,0,.82)" : "rgba(0,0,0,.25)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    const fg = img ? "#ffffff" : p.fg;

    // masthead: giant MDBLOG across the top
    const mh = fit(ctx, "MDBLOG", displayFont, { w: (wide ? W * 0.55 : W) - pad * 2, h: H * (wide ? 0.2 : 0.2) }, { min: 40, max: 600, lh: 0.8, maxLines: 1, tracking: -0.04 });
    ctx.fillStyle = fg;
    ctx.font = displayFont(mh.size);
    setTracking(ctx, -0.04, mh.size);
    drawLines(ctx, mh.lines, wide ? pad : W / 2, pad * 0.9, mh.size, 0.8, wide ? "left" : "center");
    const mhBottom = pad * 0.9 + mh.size * 0.86;
    hairline(ctx, pad, mhBottom + 18 * s, W - pad * 2, img ? "rgba(255,255,255,.7)" : ruleColor, s);
    wordmark(ctx, pad, mhBottom + 34 * s, 40 * s, fg, fonts);
    if (d.date) pill(ctx, d.date.toLocaleUpperCase("tr-TR"), W - pad, mhBottom + 34 * s, { size: 20 * s, color: fg, stroke: fg, font: fonts.sans, align: "right" });

    // bottom block
    const footH = (o.showQr ? 210 : 150) * s;
    const titleRoom = H - pad - footH - 30 * s - (mhBottom + 34 * s + 40 * s + 100 * s);
    const titleBox = { w: (wide ? W * 0.62 : W) - pad * 2, h: Math.min(H * (wide ? 0.42 : 0.34), titleRoom) };
    const t = fit(ctx, d.title, displayFont, titleBox, { min: 34 * s, max: 150 * s, lh: 0.9, maxLines: wide ? 3 : 5, tracking: -0.035 });
    const titleH = t.lines.length * t.size * 0.9;
    let y = H - pad - footH - titleH - 30 * s;
    if (d.category) {
      pill(ctx, d.category, pad, y - 64 * s, { size: 22 * s, fill: p.accent, font: fonts.sans });
    }
    ctx.fillStyle = fg;
    ctx.font = displayFont(t.size);
    setTracking(ctx, -0.035, t.size);
    drawLines(ctx, t.lines, pad, y, t.size, 0.9);
    setTracking(ctx, 0, t.size);
    footer(ctx, d, o, p, fonts, { x: pad, y: H - pad - footH, w: W - pad * 2, s }, { fg, rule: img ? "rgba(255,255,255,.7)" : ruleColor, ...qrColors });
    return canvas;
  }

  /* ============ shared header ============ */
  const headH = 64 * s;
  wordmark(ctx, pad, pad, 46 * s, p.fg, fonts);
  pill(ctx, "MDBLOG", W - pad, pad + 4 * s, { size: 20 * s, color: p.fg, stroke: p.fg, font: fonts.sans, align: "right" });
  hairline(ctx, pad, pad + headH + 6 * s, W - pad * 2, ruleColor, s);
  let top = pad + headH + 40 * s;
  const footH = (o.showQr ? 210 : 150) * s;
  const footY = H - pad - footH;

  /* ============ MANŞET: photo + headline ============ */
  if (o.template === "manset") {
    if (wide) {
      // photo right, text left
      const px = W * 0.5;
      if (img) cover(ctx, img, px, 0, W - px, H);
      else {
        ctx.fillStyle = p.accent;
        ctx.fillRect(px, 0, W - px, H);
      }
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, px, H);
      wordmark(ctx, pad, pad * 0.8, 34, p.fg, fonts);
      if (d.category) pill(ctx, d.category, px + 24, 24, { size: 18, color: "#fff", fill: "#1c1c1c", font: fonts.sans });
      const t = fit(ctx, d.title, displayFont, { w: px - pad * 2, h: H * 0.5 }, { min: 30, max: 96, lh: 0.9, maxLines: 4, tracking: -0.035 });
      ctx.fillStyle = p.fg;
      ctx.font = displayFont(t.size);
      setTracking(ctx, -0.035, t.size);
      const ty = drawLines(ctx, t.lines, pad, H * 0.24, t.size, 0.9);
      setTracking(ctx, 0, t.size);
      ctx.font = `300 ${26}px ${fonts.serif}`;
      ctx.fillStyle = p.fg;
      if (o.showWriter && d.writer) ctx.fillText(`${d.writer} yazdı.`, pad, ty + 44);
      ctx.font = `600 18px ${fonts.sans}`;
      setTracking(ctx, 0.06, 18);
      ctx.globalAlpha = 0.85;
      ctx.fillText([d.date, d.shortUrl].filter(Boolean).join("  ·  "), pad, H - pad, px - pad * 2 - (o.showQr ? 152 : 0));
      ctx.globalAlpha = 1;
      setTracking(ctx, 0, 18);
      if (o.showQr) drawQr(ctx, d.url, px - pad - 132, H - pad - 132 + 6, 132, qrColors.qrFg, qrColors.qrBg);
      return canvas;
    }

    const bottom = footY - 44 * s;
    const region = bottom - top;
    const hasSub = !!(o.showWriter && d.writer);
    const subH = hasSub ? 74 * s : 0;
    const t = fit(
      ctx,
      d.title,
      displayFont,
      { w: W - pad * 2, h: (img ? region * (o.format === "story" ? 0.4 : 0.36) : region - 90 * s) - subH },
      { min: 34 * s, max: img ? 150 * s : 230 * s, lh: 0.9, maxLines: img ? 5 : 8, tracking: -0.035 }
    );
    const titleH = t.lines.length * t.size * 0.9;
    const blockTop = bottom - subH - titleH;
    if (img) {
      const photoH = Math.max(region * 0.28, blockTop - 44 * s - top);
      cover(ctx, img, pad, top, W - pad * 2, photoH);
      if (d.category) pill(ctx, d.category, pad + 22 * s, top + 22 * s, { size: 22 * s, color: "#fff", fill: "#1c1c1c", font: fonts.sans });
    } else if (d.category) {
      pill(ctx, d.category, pad, top, { size: 24 * s, fill: p.accent, font: fonts.sans });
    }
    ctx.fillStyle = p.fg;
    ctx.font = displayFont(t.size);
    setTracking(ctx, -0.035, t.size);
    const y = drawLines(ctx, t.lines, pad, blockTop, t.size, 0.9);
    setTracking(ctx, 0, t.size);
    if (hasSub) {
      ctx.font = `300 ${40 * s}px ${fonts.serif}`;
      ctx.fillStyle = p.fg;
      ctx.textAlign = "left";
      ctx.fillText(`${d.writer} yazdı.`, pad, y + 58 * s);
    }
    footer(ctx, d, { ...o, showWriter: false }, p, fonts, { x: pad, y: footY, w: W - pad * 2, s }, { fg: p.fg, rule: ruleColor, ...qrColors });
    return canvas;
  }

  /* ============ ALINTI: quote card ============ */
  if (o.template === "alinti") {
    const quote = d.quote || d.title;
    const markSize = wide ? 150 : 300 * s;
    const photoD = img ? (wide ? 84 : 170 * s) : 0;
    const srcH = wide ? 84 : Math.max(photoD, 120 * s);
    const bottom = footY - 50 * s;
    const region = bottom - top;
    const qMax = o.format === "story" ? 128 * s : wide ? 58 : 96 * s;
    const q = fit(
      ctx,
      quote,
      (size) => `300 ${size}px ${fonts.serif}`,
      { w: (wide ? W * 0.78 : W) - pad * 2, h: region - markSize * 0.55 - srcH - 60 * s },
      { min: 24 * s, max: qMax, lh: 1.14, maxLines: 12, tracking: -0.015 }
    );
    const blockH = markSize * 0.55 + q.lines.length * q.size * 1.14 + 50 * s + srcH;
    const y0 = top + Math.max(0, (region - blockH) / 2);
    ctx.font = `600 ${markSize}px ${fonts.serif}`;
    ctx.fillStyle = p.accent;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("“", pad - markSize * 0.05, y0 + markSize * 0.7);
    ctx.fillStyle = p.fg;
    ctx.font = `300 ${q.size}px ${fonts.serif}`;
    setTracking(ctx, -0.015, q.size);
    let y = drawLines(ctx, q.lines, pad, y0 + markSize * 0.55, q.size, 1.14);
    setTracking(ctx, 0, q.size);
    y += 50 * s;
    hairline(ctx, pad, y - 22 * s, 90 * s, p.accent, s * 2);
    let tx = pad;
    if (img) {
      const r = photoD / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pad + r, y + r, r, 0, Math.PI * 2);
      ctx.clip();
      cover(ctx, img, pad, y, photoD, photoD);
      ctx.restore();
      tx = pad + photoD + 30 * s;
    }
    const st = fit(ctx, d.title, displayFont, { w: W - tx - pad - (wide ? W * 0.2 : 0), h: srcH * 0.75 }, { min: 22 * s, max: 52 * s, lh: 0.95, maxLines: 3, tracking: -0.02 });
    ctx.fillStyle = p.fg;
    ctx.font = displayFont(st.size);
    setTracking(ctx, -0.02, st.size);
    const sy = drawLines(ctx, st.lines, tx, y + 6 * s, st.size, 0.95);
    setTracking(ctx, 0, st.size);
    if (o.showWriter && d.writer) {
      ctx.font = `300 ${32 * s}px ${fonts.serif}`;
      ctx.fillText(`— ${d.writer}`, tx, sy + 40 * s);
    }
    footer(ctx, d, { ...o, showWriter: false }, p, fonts, { x: pad, y: footY, w: W - pad * 2, s }, { fg: p.fg, rule: ruleColor, ...qrColors });
    return canvas;
  }

  /* ============ TİPOGRAFİ: giant type ============ */
  if (d.category) {
    pill(ctx, d.category, pad, top, { size: 24 * s, fill: p.accent, font: fonts.sans });
  }
  let stampBottom = top;
  if (img && !wide) {
    const sw = (o.format === "story" ? 300 : 230) * s,
      sh = sw * 1.24;
    ctx.save();
    ctx.translate(W - pad - sw / 2 - 6 * s, top + sh / 2);
    ctx.rotate(0.06);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-sw / 2 - 10 * s, -sh / 2 - 10 * s, sw + 20 * s, sh + 20 * s);
    cover(ctx, img, -sw / 2, -sh / 2, sw, sh);
    ctx.restore();
    stampBottom = top + sh + 30 * s;
  } else if (d.category) {
    stampBottom = top + 76 * s;
  }
  const bottom = footY - 46 * s;
  const t = fit(ctx, d.title, displayFont, { w: W - pad * 2, h: bottom - stampBottom - 20 * s }, { min: 40 * s, max: 340 * s, lh: 0.86, maxLines: 9, tracking: -0.045 });
  ctx.fillStyle = p.fg;
  ctx.font = displayFont(t.size);
  setTracking(ctx, -0.045, t.size);
  drawLines(ctx, t.lines, pad, bottom - t.lines.length * t.size * 0.86, t.size, 0.86);
  setTracking(ctx, 0, t.size);
  footer(ctx, d, o, p, fonts, { x: pad, y: footY, w: W - pad * 2, s }, { fg: p.fg, rule: ruleColor, ...qrColors });
  return canvas;
}

/** Pick quote-worthy sentences from an article's plain text. */
export function quoteCandidates(text: string, max = 24): string[] {
  const seen = new Set<string>();
  return (text || "")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?…])\s+(?=[A-ZÇĞİÖŞÜ“"'(])/)
    .map((x) => x.trim().replace(/^["“'(]+|["”')]+$/g, ""))
    .filter((x) => x.length >= 50 && x.length <= 230 && !/https?:\/\//.test(x) && !/^(kaynak|kaynakça|credits|görsel)/i.test(x))
    .filter((x) => (seen.has(x) ? false : (seen.add(x), true)))
    .map((x, i) => {
      // sentences that lean on the previous one ("Bu…", "Ve…") make weak quotes
      const leans = /^(bu|bunun|bunu|bunlar|ve|ama|ancak|fakat|çünkü|ayrıca|o|onun|öyle|yine|hatta|sonra|böylece|dolayısıyla)\b/i.test(x);
      const sweet = x.length >= 70 && x.length <= 170;
      return { x, i, score: (sweet ? 2 : 0) - (leans ? 3 : 0) - i * 0.01 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((q) => q.x);
}
