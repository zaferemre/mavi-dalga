"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Modal from "../shed/Modal";
import { Btn, TitlePill } from "../shed/ui";
import { client } from "../../sanity/lib/client";
import { SITE_URL } from "../shed/Seo";
import { upTitle } from "../shed/format";
import {
  FORMATS,
  PALETTES,
  TEMPLATES,
  type Fonts,
  type FormatId,
  type PaletteId,
  type PosterData,
  type PosterOptions,
  type TemplateId,
  quoteCandidates,
  renderPoster,
  resolveFonts,
} from "./poster";
import s from "./Share.module.css";

export type ShareTarget = {
  title: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  categories?: string[];
  publishedAt?: string | null;
  language?: string | null;
  writers?: string; // "İdil Dokuz" or "A & B"
  bodyText?: string | null;
};

const PREFS_KEY = "md_share_prefs_v1";
const DEFAULTS: PosterOptions = {
  template: "manset",
  format: "story",
  palette: "mavi",
  showPhoto: true,
  showQr: true,
  showWriter: true,
};

const dateTR = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "";

/** Sanity image at a size that's sharp on a 1080px poster but quick to load. */
const posterPhoto = (url?: string | null) =>
  url ? (url.includes("cdn.sanity.io") ? `${url.split("?")[0]}?w=1600&fm=jpg&q=86` : url) : null;

function socialLinks(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const both = encodeURIComponent(`${title} — ${url}`);
  return [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${both}` },
    { id: "x", label: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}&via=mavidalgadergi` },
    { id: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}` },
    { id: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "bluesky", label: "Bluesky", href: `https://bsky.app/intent/compose?text=${both}` },
    {
      id: "email",
      label: "E-posta",
      href: `mailto:?subject=${t}&body=${encodeURIComponent(`${title}\n\nMavi Dalga'da oku: ${url}`)}`,
    },
  ];
}

export default function ShareStudio({
  open,
  onClose,
  target,
}: {
  open: boolean;
  onClose: () => void;
  target: ShareTarget | null;
}) {
  const [opts, setOpts] = useState<PosterOptions>(DEFAULTS);
  const [fonts, setFonts] = useState<Fonts | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [status, setStatus] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [bodyText, setBodyText] = useState<string>("");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [customQuote, setCustomQuote] = useState("");
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [canCopyImage, setCanCopyImage] = useState(false);
  const renderId = useRef(0);
  const prevUrl = useRef<string | null>(null);

  const url = target ? `${SITE_URL}/mdblog/${target.slug}` : SITE_URL;
  const title = target?.title || "";

  /* ---------- capabilities + saved prefs ---------- */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
      if (saved && typeof saved === "object") setOpts((o) => ({ ...o, ...saved }));
    } catch {}
    setCanShare(typeof navigator !== "undefined" && "share" in navigator);
    try {
      const probe = new File([new Blob(["x"], { type: "image/jpeg" })], "x.jpg", { type: "image/jpeg" });
      setCanShareFiles(!!(navigator as any).canShare?.({ files: [probe] }));
    } catch {}
    setCanCopyImage(
      typeof window !== "undefined" &&
        "ClipboardItem" in window &&
        !!navigator.clipboard?.write &&
        window.matchMedia("(hover: hover)").matches
    );
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(opts));
    } catch {}
  }, [opts]);

  /* ---------- fonts once ---------- */
  useEffect(() => {
    if (!open || fonts) return;
    resolveFonts().then(setFonts);
  }, [open, fonts]);

  /* ---------- article text for quotes ---------- */
  useEffect(() => {
    if (!open || !target) return;
    setQuoteIdx(0);
    setCustomQuote("");
    if (target.bodyText) {
      setBodyText(target.bodyText);
      return;
    }
    setBodyText("");
    let alive = true;
    client
      .fetch<{ t?: string }>(`*[_type == "post" && slug.current == $slug][0]{ "t": pt::text(body) }`, { slug: target.slug })
      .then((r) => alive && setBodyText(r?.t || ""))
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target?.slug, target?.bodyText]);

  const quotes = useMemo(() => {
    const q = quoteCandidates(bodyText);
    if (!q.length && target?.description && target.description.length > 30) q.push(target.description);
    return q;
  }, [bodyText, target]);

  const quote = customQuote.trim() || quotes[quoteIdx] || target?.description || title;

  const data: PosterData | null = useMemo(() => {
    if (!target) return null;
    return {
      title: upTitle(target.title, target.language),
      quote,
      writer: target.writers || "",
      date: dateTR(target.publishedAt),
      category: target.categories?.[0] ? target.categories[0].toLocaleUpperCase("tr-TR") : "",
      url,
      shortUrl: "MAVIDALGA.ORG/MDBLOG",
    };
  }, [target, quote, url]);

  const photo = posterPhoto(target?.image);

  /* ---------- live preview (half resolution, debounced) ---------- */
  useEffect(() => {
    if (!open || !data || !fonts) return;
    const id = ++renderId.current;
    setRendering(true);
    const t = window.setTimeout(async () => {
      const canvas = document.createElement("canvas");
      await renderPoster(canvas, data, opts, photo, fonts, 0.5);
      if (id !== renderId.current) return;
      canvas.toBlob(
        (blob) => {
          if (!blob || id !== renderId.current) return;
          const u = URL.createObjectURL(blob);
          if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
          prevUrl.current = u;
          setPreview(u);
          setRendering(false);
        },
        "image/jpeg",
        0.85
      );
    }, 70);
    return () => window.clearTimeout(t);
  }, [open, data, opts, photo, fonts]);

  useEffect(
    () => () => {
      if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
    },
    []
  );

  useEffect(() => {
    if (!status) return;
    const t = window.setTimeout(() => setStatus(""), 2800);
    return () => window.clearTimeout(t);
  }, [status]);

  /* ---------- full-size export ---------- */
  const exportBlob = useCallback(
    async (type: "image/jpeg" | "image/png" = "image/jpeg") => {
      if (!data) throw new Error("no data");
      const f = fonts || (await resolveFonts());
      const canvas = document.createElement("canvas");
      await renderPoster(canvas, data, opts, photo, f, 1);
      return new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), type, 0.92)
      );
    },
    [data, fonts, opts, photo]
  );

  const fileName = (ext: string) => `mavidalga-${target?.slug || "mdblog"}-${opts.template}-${opts.format}.${ext}`;

  const run = async (name: string, fn: () => Promise<void>) => {
    setBusyAction(name);
    try {
      await fn();
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        console.error(e);
        setStatus("Bir şeyler ters gitti. Tekrar dener misin?");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const download = () =>
    run("download", async () => {
      const blob = await exportBlob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fileName("jpg");
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setStatus("Görsel indirildi.");
    });

  const shareImage = () =>
    run("share", async () => {
      const blob = await exportBlob();
      const file = new File([blob], fileName("jpg"), { type: "image/jpeg" });
      await (navigator as any).share({ files: [file], title, text: `${title} — ${url}` });
      setStatus("Paylaşıldı. Su çok güzel!");
    });

  const copyImage = () =>
    run("copy", async () => {
      const blob = await exportBlob("image/png");
      await navigator.clipboard.write([new (window as any).ClipboardItem({ "image/png": blob })]);
      setStatus("Görsel panoya kopyalandı. Yapıştırman yeterli.");
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Bağlantı kopyalandı.");
    } catch {
      setStatus("Kopyalanamadı. Bağlantıyı seçip elle kopyala.");
    }
  };

  const systemShare = () =>
    run("system", async () => {
      await (navigator as any).share({ title, text: target?.description || title, url });
    });

  const set = <K extends keyof PosterOptions>(k: K, v: PosterOptions[K]) => setOpts((o) => ({ ...o, [k]: v }));
  const fmt = FORMATS.find((f) => f.id === opts.format)!;

  return (
    <Modal open={open && !!target} onClose={onClose} className={s.studio} label="Paylaş">
      {target ? (
        <div className={s.grid}>
          {/* ---------- preview ---------- */}
          <div className={s.stageCol}>
            <div className={s.stage} data-format={opts.format}>
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt={`Paylaşım görseli önizlemesi: ${TEMPLATES.find((t) => t.id === opts.template)?.label}, ${fmt.label}`}
                  className={`${s.poster} ${rendering ? s.posterBusy : ""}`}
                  style={{ aspectRatio: `${fmt.W} / ${fmt.H}` }}
                />
              ) : (
                <div className={s.posterSkeleton} style={{ aspectRatio: `${fmt.W} / ${fmt.H}` }}>
                  <span className="t-pill-m">GÖRSEL HAZIRLANIYOR…</span>
                </div>
              )}
            </div>
            <p className={`t-pill-s ${s.stageMeta}`}>
              {fmt.label.toLocaleUpperCase("tr-TR")} · {fmt.W}×{fmt.H} · JPG
            </p>
          </div>

          {/* ---------- controls ---------- */}
          <div className={s.side}>
            <div className={s.head}>
              <TitlePill fill="blue">Paylaş</TitlePill>
              <h2 className={`t-h5 ${s.title}`}>Yazıyı paylaş.</h2>
              <p className={`t-body-alt ${s.lead}`}>
                Bir tasarım seç, renklerle oyna, hikâyene ya da akışına koy. Görseldeki QR kod doğrudan yazıya götürür.
              </p>
            </div>

            <fieldset className={s.group}>
              <legend className="f-input__label">Tasarım</legend>
              <div className={s.templates}>
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={opts.template === t.id}
                    className={`${s.templateBtn} ${opts.template === t.id ? s.on : ""}`}
                    onClick={() => set("template", t.id as TemplateId)}
                  >
                    <span className={s.templateIcon} data-t={t.id} aria-hidden>
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className={s.templateText}>
                      <b>{t.label}</b>
                      <small>{t.hint}</small>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            {opts.template === "alinti" ? (
              <fieldset className={s.group}>
                <legend className="f-input__label">Alıntı</legend>
                {quotes.length ? (
                  <div className={s.quotes} data-lenis-prevent>
                    {quotes.map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={!customQuote && quoteIdx === i}
                        className={`${s.quoteBtn} ${!customQuote && quoteIdx === i ? s.on : ""}`}
                        onClick={() => {
                          setCustomQuote("");
                          setQuoteIdx(i);
                        }}
                      >
                        “{q}”
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="t-pill-m" style={{ opacity: 0.6 }}>
                    CÜMLELER YÜKLENİYOR…
                  </p>
                )}
                <label className="f-input" style={{ marginTop: 10 }}>
                  <span className="f-input__label">Ya da kendi cümleni yaz</span>
                  <textarea
                    className={`f-input__el ${s.customQuote}`}
                    maxLength={240}
                    rows={2}
                    placeholder="Yazıdan en sevdiğin cümle…"
                    value={customQuote}
                    onChange={(e) => setCustomQuote(e.target.value)}
                  />
                </label>
              </fieldset>
            ) : null}

            <fieldset className={s.group}>
              <legend className="f-input__label">Boyut</legend>
              <div className={s.row}>
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={opts.format === f.id}
                    className={`${s.chip} ${opts.format === f.id ? s.on : ""}`}
                    onClick={() => set("format", f.id as FormatId)}
                  >
                    <span className={s.ratio} style={{ aspectRatio: `${f.W} / ${f.H}` }} aria-hidden />
                    {f.label}
                    <small>{f.sub}</small>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend className="f-input__label">Renk</legend>
              <div className={s.swatches}>
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={opts.palette === p.id}
                    aria-label={p.label}
                    title={p.label}
                    className={`${s.swatch} ${opts.palette === p.id ? s.on : ""}`}
                    style={{ background: p.bg, color: p.fg, boxShadow: `inset 0 0 0 1px rgba(0,0,0,.12)` }}
                    onClick={() => set("palette", p.id as PaletteId)}
                  >
                    <span style={{ background: p.accent }} />
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend className="f-input__label">Göster</legend>
              <div className={s.row}>
                {(
                  [
                    ["showPhoto", "Fotoğraf"],
                    ["showWriter", "Yazar"],
                    ["showQr", "QR kod"],
                  ] as [keyof PosterOptions, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    role="switch"
                    aria-checked={!!opts[k]}
                    className={`${s.toggle} ${opts[k] ? s.on : ""}`}
                    onClick={() => set(k, !opts[k] as any)}
                  >
                    <span className={s.knob} aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className={s.group}>
              <span className="f-input__label">Bağlantı</span>
              <div className={s.linkRow}>
                <input readOnly value={url} className="f-input__el" onFocus={(e) => e.currentTarget.select()} aria-label="Yazının bağlantısı" />
                <Btn theme="blue" small onClick={copyLink}>
                  Kopyala
                </Btn>
              </div>
              <div className={s.socials}>
                {socialLinks(url, title).map((l) => (
                  <a key={l.id} href={l.href} target="_blank" rel="noopener noreferrer" className={s.social} lang="en">
                    {l.label}
                  </a>
                ))}
                {canShare ? (
                  <button type="button" className={s.social} onClick={systemShare}>
                    Diğer…
                  </button>
                ) : null}
              </div>
            </div>

          </div>
        </div>
      ) : null}
      {target ? (
        <>
          {/* ---------- pinned actions ---------- */}
          <div className={s.bar}>
            <p className={`t-pill-m ${s.status}`} role="status" aria-live="polite">
              {status
                ? status.toLocaleUpperCase("tr-TR")
                : `${TEMPLATES.find((t) => t.id === opts.template)?.label.toLocaleUpperCase("tr-TR")} · ${fmt.label.toLocaleUpperCase("tr-TR")}`}
            </p>
            <div className={s.actions}>
              {canShareFiles ? (
                <Btn theme="blue" filled onClick={shareImage} disabled={!!busyAction}>
                  {busyAction === "share" ? "Hazırlanıyor…" : "Görseli paylaş"}
                </Btn>
              ) : null}
              <Btn theme="blue" filled={!canShareFiles} onClick={download} disabled={!!busyAction}>
                {busyAction === "download" ? "Hazırlanıyor…" : "İndir"}
              </Btn>
              {canCopyImage ? (
                <Btn theme="blue" onClick={copyImage} disabled={!!busyAction}>
                  {busyAction === "copy" ? "Kopyalanıyor…" : "Görseli kopyala"}
                </Btn>
              ) : null}
            </div>

          </div>
        </>
      ) : null}
    </Modal>
  );
}
