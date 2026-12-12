"use client";

import React, { useEffect, useState, useRef } from "react";
import Modal from "../shed/Modal";
import { ArrowIcon, Btn } from "../shed/ui";
import { upTR } from "../shed/nav";
import type { Post } from "./MDBlogView";
import st from "./MDBlog.module.css";

/* NOTE: the poster renderer below (Chronica Pro + palettes) is the exported
   story image, not site UI — it is intentionally left unchanged. */

type PosterVariant =
  | "story-dark"
  | "story-light"
  | "story-royal"
  | "story-orange"
  | "story-maroon"
  | "story-navy"
  | "story-ice";

const VARIANTS: PosterVariant[] = [
  "story-dark",
  "story-light",
  "story-royal",
  "story-orange",
  "story-maroon",
  "story-navy",
  "story-ice",
];

const VARIANT_LABEL: Record<PosterVariant, string> = {
  "story-dark": "Story • Dark",
  "story-light": "Story • Light",
  "story-royal": "Story • Royal",
  "story-orange": "Story • Orange",
  "story-maroon": "Story • Maroon",
  "story-navy": "Story • Navy",
  "story-ice": "Story • Ice",
};

const BASE_SIZES: Record<PosterVariant, { W: number; H: number; ar: "9/16" }> =
  Object.fromEntries(
    VARIANTS.map((v) => [v, { W: 1080, H: 1920, ar: "9/16" }])
  ) as any;

type Theme = {
  bgTop: string;
  bgBottom: string;
  text: string;
  subText: string;
  vignette: string;
  textShadow: string;
  isDark: boolean;
};

const mkTheme = (top: string, bottom: string, isDark: boolean): Theme => ({
  bgTop: top,
  bgBottom: bottom,
  text: isDark ? "#ffffff" : "#0b1220",
  subText: isDark ? "rgba(255,255,255,0.9)" : "rgba(11,18,32,0.85)",
  vignette: isDark ? "rgba(0,0,0,0.38)" : "rgba(255,255,255,0.3)",
  textShadow: isDark ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.7)",
  isDark,
});

const THEMES: Record<PosterVariant, Theme> = {
  "story-dark": mkTheme("#0f172a", "#111827", true),
  "story-light": mkTheme("#ffffff", "#f3f4f6", false),
  "story-royal": mkTheme("#482579", "#2d164b", true),
  "story-orange": mkTheme("#fe5200", "#b83b00", true),
  "story-maroon": mkTheme("#6e0000", "#3c0000", true),
  "story-navy": mkTheme("#052941", "#021622", true),
  "story-ice": mkTheme("#d9eef3", "#89b0bf", false),
};

/* ===== Helpers ===== */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = (text || "").trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? current + " " + w : w;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

async function guessFocalPoint(img: HTMLImageElement) {
  try {
    const grid = 6;
    const cw = Math.max(1, Math.floor(img.width / grid));
    const ch = Math.max(1, Math.floor(img.height / grid));
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    let bestI = 3,
      bestJ = 3,
      bestVar = -1;
    for (let j = 0; j < grid; j++) {
      for (let i = 0; i < grid; i++) {
        const x = i * cw;
        const y = j * ch;
        const d = g.getImageData(x, y, cw, ch).data;
        let sum = 0,
          sumSq = 0,
          n = cw * ch;
        for (let p = 0; p < d.length; p += 4) {
          const L = 0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2];
          sum += L;
          sumSq += L * L;
        }
        const mean = sum / n;
        const variance = sumSq / n - mean * mean;
        if (variance > bestVar) {
          bestVar = variance;
          bestI = i;
          bestJ = j;
        }
      }
    }
    return { fx: (bestI + 0.5) / grid, fy: (bestJ + 0.5) / grid };
  } catch {
    return { fx: 0.5, fy: 0.5 };
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dW: number,
  dH: number,
  fx = 0.5,
  fy = 0.5
) {
  const sR = img.width / img.height;
  const dR = dW / dH;
  let sW = img.width,
    sH = img.height;
  if (sR > dR) sW = img.height * dR;
  else sH = img.width / dR;
  const sX = Math.max(0, Math.min(img.width - sW, img.width * fx - sW / 2));
  const sY = Math.max(0, Math.min(img.height - sH, img.height * fy - sH / 2));
  ctx.drawImage(img, sX, sY, sW, sH, dx, dy, dW, dH);
}

/* ===== Poster Renderer ===== */
async function drawPosterVariant({
  imgUrl,
  title,
  author,
  description,
  brand,
  logoUrl,
  variant,
  scale = 2,
}: {
  imgUrl: string;
  title: string;
  author?: string;
  description?: string;
  brand: string;
  logoUrl: string;
  variant: PosterVariant;
  scale?: number;
}) {
  const { W, H } = BASE_SIZES[variant];
  const theme = THEMES[variant];

  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  let img: HTMLImageElement | null = null;
  let logo: HTMLImageElement | null = null;
  try {
    img = await loadImage(imgUrl);
  } catch {}
  try {
    logo = await loadImage(logoUrl);
  } catch {}

  if (img) {
    const { fx, fy } = await guessFocalPoint(img);
    const topH = Math.floor(H * 0.55);
    drawImageCover(ctx, img, 0, 0, W, topH, fx, fy);

    const fade = ctx.createLinearGradient(0, topH * 0.7, 0, topH);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(1, theme.isDark ? "rgba(0,0,0,0.4)" : "rgba(0,0,0,0.1)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, topH * 0.7, W, topH * 0.3);

    const radial = ctx.createRadialGradient(
      W / 2,
      H / 2,
      Math.min(W, H) * 0.2,
      W / 2,
      H / 2,
      Math.max(W, H) * 0.65
    );
    radial.addColorStop(0, "rgba(0,0,0,0)");
    radial.addColorStop(1, theme.vignette);
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, W, H);
  }

  const padX = 72;
  let y = Math.floor(H * 0.55) + 72;

  ctx.font = `800 64px "Chronica Pro", sans-serif`;
  ctx.fillStyle = theme.text;
  ctx.textBaseline = "top";
  ctx.shadowColor = theme.textShadow;
  ctx.shadowBlur = theme.isDark ? 6 : 0;
  for (const line of wrapText(ctx, title, W - padX * 2, 76, 4)) {
    ctx.fillText(line, padX, y);
    y += 76;
  }
  ctx.shadowBlur = 0;

  if (author) {
    ctx.font = `600 36px "Chronica Pro", sans-serif`;
    ctx.fillStyle = theme.subText;
    ctx.fillText(author, padX, y + 8);
    y += 56;
  }

  if (description) {
    ctx.font = `400 36px "Chronica Pro", sans-serif`;
    ctx.fillStyle = theme.subText;
    for (const line of wrapText(ctx, description, W - padX * 2, 50, 6)) {
      ctx.fillText(line, padX, y);
      y += 50;
    }
  }

  if (logo) {
    const targetHeight = 64;
    const aspect = logo.width / logo.height;
    const logoWidth = targetHeight * aspect;
    const padY = 72;
    const yPos = H - padY - targetHeight;

    ctx.drawImage(logo, padX, yPos, logoWidth, targetHeight);

    ctx.font = `700 28px "Chronica Pro", sans-serif`;
    ctx.fillStyle = theme.text;
    const textY = yPos + targetHeight / 2 - 14;
    ctx.fillText(brand, padX + logoWidth + 20, textY);
  }

  return canvas.toDataURL("image/png");
}

/* ===== Component ===== */
const VARIANT_TR: Record<PosterVariant, string> = {
  "story-dark": "Koyu",
  "story-light": "Açık",
  "story-royal": "Mor",
  "story-orange": "Turuncu",
  "story-maroon": "Bordo",
  "story-navy": "Lacivert",
  "story-ice": "Buz",
};

export default function ShareModal({
  open,
  post,
  imgUrl,
  permalink,
  onClose,
  brand = "MDBlog",
  logoUrl = "/logologo.png",
}: {
  open: boolean;
  post: Post;
  imgUrl: string;
  permalink: string;
  onClose: () => void;
  brand?: string;
  logoUrl?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [status, setStatus] = useState("");
  const [images, setImages] = useState<Record<PosterVariant, string>>(
    Object.fromEntries(VARIANTS.map((v) => [v, ""])) as any
  );

  const touchStartX = useRef<number | null>(null);

  const title = post?.title ?? "Başlık";
  const author = post?.author?.name ?? "";
  const description = post?.description ?? "";

  const changeStory = (dir: "prev" | "next") => {
    setActiveIdx((prev) => {
      if (dir === "prev") return prev === 0 ? VARIANTS.length - 1 : prev - 1;
      return prev === VARIANTS.length - 1 ? 0 : prev + 1;
    });
  };

  useEffect(() => {
    let mounted = true;
    if (!open) return;
    setStatus("");
    (async () => {
      setBusy(true);
      const results = await Promise.all(
        VARIANTS.map((v) =>
          drawPosterVariant({
            imgUrl,
            title,
            author,
            description,
            brand,
            logoUrl,
            variant: v,
          }).catch(() => "")
        )
      );
      if (mounted) {
        setImages((prev) => {
          const next = { ...prev };
          VARIANTS.forEach((v, i) => (next[v] = results[i]));
          return next;
        });
        setBusy(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [open, imgUrl, title, author, description, brand, logoUrl]);

  // auto-clear inline status text
  useEffect(() => {
    if (!status) return;
    const t = window.setTimeout(() => setStatus(""), 2400);
    return () => clearTimeout(t);
  }, [status]);

  const activeVariant = VARIANTS[activeIdx];
  const activeUrl = images[activeVariant];
  const slugName = post.slug?.current ?? "mdblog";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(permalink);
      setStatus("Bağlantı kopyalandı.");
    } catch {
      setStatus("Kopyalanamadı — bağlantıyı seçip elle kopyalayın.");
    }
  };

  const downloadActive = () => {
    if (!activeUrl) return;
    const a = document.createElement("a");
    a.href = activeUrl;
    a.download = `${slugName}-${activeVariant}.png`;
    a.click();
  };

  const downloadAll = () =>
    VARIANTS.forEach((v, i) => {
      const url = images[v];
      if (!url) return;
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slugName}-${v}.png`;
      setTimeout(() => a.click(), i * 60);
    });

  const systemShare = () => {
    if ((navigator as any).share) {
      (navigator as any)
        .share({ title, text: description || title, url: permalink })
        .catch(() => {});
    } else {
      void copyLink();
    }
  };

  return (
    <Modal open={open} onClose={onClose} className={st.share} label="Paylaş">
      <div className={st.shGrid}>
        {/* Active poster */}
        <div
          className={st.shStage}
          onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX.current !== null) {
              const diff = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(diff) > 50) changeStory(diff > 0 ? "prev" : "next");
            }
            touchStartX.current = null;
          }}
        >
          {busy ? (
            <div className={`t-pill-m ${st.shStageMsg}`}>GÖRSELLER HAZIRLANIYOR…</div>
          ) : activeUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={activeUrl} alt={VARIANT_LABEL[activeVariant]} />
          ) : (
            <div className={`t-pill-m ${st.shStageMsg}`}>GÖRSEL OLUŞTURULAMADI.</div>
          )}
          {!busy && activeUrl ? (
            <>
              <button
                type="button"
                className={`${st.shArrow} ${st.shArrowPrev}`}
                onClick={() => changeStory("prev")}
                aria-label="Önceki görsel"
              >
                <ArrowIcon />
              </button>
              <button
                type="button"
                className={`${st.shArrow} ${st.shArrowNext}`}
                onClick={() => changeStory("next")}
                aria-label="Sonraki görsel"
              >
                <ArrowIcon />
              </button>
            </>
          ) : null}
        </div>

        <div className={st.shSide}>
          <h2 className={`t-h5 ${st.shTitle}`}>PAYLAŞ</h2>

          <p className="t-body-alt">
            Yazının hikâye görselini seç, indir ya da bağlantıyı paylaş.
          </p>

          <div className={st.shCounter}>
            <span className="t-pill-m">{upTR(`Hikâye — ${VARIANT_TR[activeVariant]}`)}</span>
            <span className="t-pill-m">
              {String(activeIdx + 1).padStart(2, "0")} / {String(VARIANTS.length).padStart(2, "0")}
            </span>
          </div>

          {/* Thumbnails — desktop only */}
          <div className={st.shThumbs}>
            {VARIANTS.map((v, i) => (
              <button
                key={v}
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`${st.shThumb} ${i === activeIdx ? st.shThumbActive : ""}`}
                title={`Hikâye — ${VARIANT_TR[v]}`}
                aria-label={`Hikâye — ${VARIANT_TR[v]}`}
                aria-pressed={i === activeIdx}
              >
                {images[v] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={images[v]} alt="" />
                ) : null}
              </button>
            ))}
          </div>

          {/* Permalink */}
          <label className="f-input">
            <span className="f-input__label">Bağlantı</span>
            <span className={st.shLinkRow}>
              <input
                readOnly
                value={permalink}
                className="f-input__el"
                onFocus={(e) => e.currentTarget.select()}
              />
              <Btn theme="blue" onClick={copyLink} style={{ alignSelf: "center" }}>
                Kopyala
              </Btn>
            </span>
          </label>

          <div className={st.shActions}>
            <Btn theme="blue" filled onClick={downloadActive} disabled={!activeUrl || busy}>
              PNG İndir
            </Btn>
            <Btn theme="blue" onClick={downloadAll} disabled={busy}>
              Tümünü İndir
            </Btn>
            <Btn theme="blue" onClick={systemShare}>
              Sistemde Paylaş
            </Btn>
          </div>

          <p className={`t-pill-m ${st.shStatus}`} aria-live="polite">
            {status ? upTR(status) : "\u00a0"}
          </p>
        </div>
      </div>
    </Modal>
  );
}
