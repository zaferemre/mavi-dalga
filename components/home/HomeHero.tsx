"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Header from "../shed/Header";
import Marquee from "../shed/Marquee";
import SplitText from "../shed/SplitText";
import { scrollToY, useSite } from "../shed/SiteContext";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type HeroImage = { src: string; alt: string };

export const HERO_IMAGES: HeroImage[] = [
  { src: "/seashoreMain.jpg", alt: "Gün batımında kıyıya vuran dalgalar" },
  { src: "/denizAna.jpg", alt: "Turuncu denizanaları" },
  { src: "/orangeLady.jpg", alt: "Flaming June tablosu" },
  { src: "/ebruMain.jpg", alt: "Mavi ebru deseni" },
  { src: "/dalgaMain.jpg", alt: "Açık denizde dalgalar" },
  { src: "/orangeEbru.jpg", alt: "Turuncu ebru deseni" },
  { src: "/trousers-underwear-nostalgia-past-54611.jpeg", alt: "Gökyüzünde çamaşır ipi" },
];

const INTRO_KEY = "md_intro_done_v1";
const AUTOPLAY_MS = 6000;
const TITLE = "SU ÇOK GÜZEL";

export default function HomeHero({ images = HERO_IMAGES }: { images?: HeroImage[] }) {
  const { lenis } = useSite();
  const root = useRef<HTMLElement>(null);
  const assets = useRef<HTMLDivElement>(null);
  const parallax = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const figs = useRef<(HTMLDivElement | null)[]>([]);
  const z = useRef(10);
  const busy = useRef(false);
  const [cur, setCur] = useState(0);
  const curRef = useRef(0);
  const [visible, setVisible] = useState(false);
  const [timerKey, setTimerKey] = useState(0);

  // photos that failed to load are skipped so a broken-image box never shows
  const [broken, setBroken] = useState<number[]>([]);
  const brokenRef = useRef<Set<number>>(new Set());
  const nextFrom = useCallback(
    (from: number) => {
      for (let k = 1; k <= images.length; k++) {
        const i = (from + k) % images.length;
        if (!brokenRef.current.has(i)) return i;
      }
      return from;
    },
    [images.length]
  );
  const markBroken = useCallback((i: number) => {
    if (brokenRef.current.has(i)) return;
    brokenRef.current.add(i);
    setBroken(Array.from(brokenRef.current));
  }, []);
  const next = nextFrom(cur);

  /* ---------- fit the giant title to the viewport width (desktop) ---------- */
  const fit = useCallback(() => {
    const h = titleRef.current;
    if (!h) return;
    h.style.fontSize = "";
    if (window.innerWidth < 1024) return;
    const avail = h.clientWidth - window.innerWidth * 0.015;
    const inner = h.firstElementChild as HTMLElement | null;
    if (!inner) return;
    const w = inner.scrollWidth;
    if (w > 0) {
      const base = parseFloat(getComputedStyle(h).fontSize);
      h.style.fontSize = `${(base * avail) / w}px`;
    }
  }, []);

  useEffect(() => {
    fit();
    (document as any).fonts?.ready?.then(fit).catch(() => {});
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [fit]);

  /* ---------- slide to an image (carousel) ---------- */
  const goTo = useCallback(
    (idx: number, opts: { duration?: number } = {}) => {
      const layer = layers.current[idx];
      const fig = figs.current[idx];
      if (!layer || !fig || busy.current) return;
      busy.current = true;
      z.current += 1;
      gsap.set(layer, { zIndex: z.current, clipPath: "inset(100% 0% 0% 0%)", visibility: "visible" });
      gsap.set(fig, { scale: 1.18, yPercent: 6 });
      const d = opts.duration ?? 1.2;
      const tl = gsap.timeline({
        onComplete: () => {
          busy.current = false;
          // hide the others below so they can be re-used
          layers.current.forEach((l, i) => {
            if (l && i !== idx) gsap.set(l, { clipPath: "inset(100% 0% 0% 0%)", visibility: "hidden" });
          });
        },
      });
      tl.to(layer, { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "expo.inOut" }, 0);
      tl.to(fig, { scale: 1, yPercent: 0, duration: d * 1.35, ease: "expo.out" }, d * 0.25);
      curRef.current = idx;
      setCur(idx);
      setTimerKey((k) => k + 1);
    },
    []
  );

  /* ---------- intro ---------- */
  useIso(() => {
    const a = assets.current;
    if (!a) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let played = false;
    try {
      played = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {}

    const first = layers.current[0];
    if (!first) return;

    if (played || reduce) {
      gsap.set(first, { zIndex: z.current, clipPath: "inset(0% 0% 0% 0%)", visibility: "visible" });
      (window as any).__mdIntroDone = true;
      const t = window.setTimeout(() => setVisible(true), 120);
      return () => window.clearTimeout(t);
    }

    (window as any).__mdIntroDone = false;
    lenis.current?.stop();
    const vw = window.innerWidth;
    const vh = a.clientHeight;
    const boxW = vw >= 1024 ? vw * 0.265 : vw * 0.7;
    const boxH = (boxW * 273) / 424;
    const ix = (vw - boxW) / 2;
    const iy = (vh - boxH) / 2;
    const s = boxW / vw;

    gsap.set(a, { clipPath: `inset(${iy}px ${ix}px ${iy}px ${ix}px)` });
    figs.current.forEach((f) => f && gsap.set(f, { scale: s * 1.08, yPercent: 0 }));

    // flash order: everything except the first, then land on the first
    const order = [...images.map((_, i) => i).slice(1), 0];
    const tl = gsap.timeline({ delay: 0.55 });
    order.forEach((idx, k) => {
      const l = layers.current[idx];
      if (!l) return;
      tl.set(l, { zIndex: ++z.current, clipPath: "inset(100% 0% 0% 0%)", visibility: "visible" }, k * 0.36);
      tl.to(l, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.34, ease: "power3.out" }, k * 0.36);
    });
    const expandAt = order.length * 0.36 + 0.25;
    tl.to(a, { clipPath: "inset(0px 0px 0px 0px)", duration: 1.25, ease: "expo.inOut" }, expandAt);
    tl.to(
      figs.current.filter(Boolean),
      { scale: 1, duration: 1.25, ease: "expo.inOut" },
      expandAt
    );
    tl.call(() => setVisible(true), [], expandAt + 0.95);
    tl.call(
      () => {
        gsap.set(a, { clearProps: "clipPath" });
        layers.current.forEach((l, i) => {
          if (l && i !== 0) gsap.set(l, { clipPath: "inset(100% 0% 0% 0%)", visibility: "hidden" });
        });
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
        lenis.current?.start();
        (window as any).__mdIntroDone = true;
        window.dispatchEvent(new Event("md:intro-done"));
      },
      [],
      expandAt + 1.3
    );
    // impatient visitors: any scroll, key, click or touch fast-forwards the intro
    const skip = () => {
      if (tl.progress() < 1) tl.timeScale(5);
      remove();
    };
    const evs: (keyof WindowEventMap)[] = ["wheel", "touchstart", "keydown", "pointerdown"];
    const remove = () => evs.forEach((ev) => window.removeEventListener(ev, skip));
    evs.forEach((ev) => window.addEventListener(ev, skip, { passive: true }));

    return () => {
      remove();
      tl.kill();
      lenis.current?.start();
    };
  }, []);

  /* ---------- autoplay ---------- */
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => goTo(nextFrom(curRef.current)), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [visible, timerKey, goTo, nextFrom]);

  // if the photo on screen failed, move on straight away
  useEffect(() => {
    if (visible && broken.includes(curRef.current)) goTo(nextFrom(curRef.current), { duration: 0.6 });
  }, [broken, visible, goTo, nextFrom]);

  /* ---------- parallax ----------
     Prefer CSS scroll-driven animation (runs on the compositor, perfectly in
     step with touch scrolling). Fall back to a scroll listener only on
     devices with a mouse; on phones without support we skip it, because a
     main-thread parallax visibly trails the finger. */
  const [sdParallax, setSdParallax] = useState(false);
  useEffect(() => {
    const p = parallax.current;
    if (!p) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: scroll()")) {
      setSdParallax(true);
      return;
    }
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) p.style.transform = `translate3d(0, ${y * 0.35}px, 0)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={root}
      className={`hh ${visible ? "hh--visible" : ""} ${sdParallax ? "hh--sd" : ""}`}
      aria-label="Mavi Dalga"
    >
      <div className="hh__assets" ref={assets}>
        <div className="hh__parallax" ref={parallax}>
          {images.map((img, i) => (
            <div
              key={img.src}
              className="hh__layer"
              ref={(el) => {
                layers.current[i] = el;
              }}
            >
              <div
                className="hh__fig"
                ref={(el) => {
                  figs.current[i] = el;
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={i === cur ? img.alt : ""}
                  loading="eager"
                  decoding="async"
                  onError={() => markBroken(i)}
                  // errors that happen before hydration never reach onError: check on mount too
                  ref={(el) => {
                    if (el && el.complete && el.naturalWidth === 0 && el.getAttribute("src")) markBroken(i);
                  }}
                  style={broken.includes(i) ? { visibility: "hidden" } : undefined}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hh__shade" />

      <Header
        overlay
        light
        line
        className={`hh__chrome ${visible ? "" : "site-header--line-hidden"}`}
        center={
          <Marquee
            className="t-p2-alt"
            items={["Su çok güzel, gelsene!", "1989'dan beri Marmara Tıp'ın öğrenci dergisi"]}
          />
        }
      />

      <h1 ref={titleRef} className="hh__title t-h1">
        <SplitText text={TITLE} mode="chars" visible={visible} stagger={0.035} as="span" />
      </h1>

      <button
        type="button"
        className="hh__control"
        onClick={() => goTo(next)}
        aria-label="Sonraki görsel"
        data-cursor="SONRAKİ"
        data-cursor-small
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={images[next].src}
          src={images[next].src}
          alt=""
          onError={() => markBroken(next)}
          ref={(el) => {
            if (el && el.complete && el.naturalWidth === 0 && el.getAttribute("src")) markBroken(next);
          }}
        />
        <svg className="hh__timer" viewBox="0 0 140 86" preserveAspectRatio="none" aria-hidden>
          <rect
            key={timerKey}
            x="1.5"
            y="1.5"
            width="137"
            height="83"
            rx="41.5"
            pathLength={1}
            style={{
              strokeDasharray: 1,
              strokeDashoffset: 1,
              animation: visible ? `md-timer ${AUTOPLAY_MS}ms linear forwards` : "none",
            }}
          />
        </svg>
      </button>

      <button
        type="button"
        className="hh__scroll"
        onClick={() => {
          const target = root.current?.nextElementSibling as HTMLElement | null;
          if (target) scrollToY(lenis.current, target);
        }}
        aria-label="Aşağı kaydır"
      >
        <span className="clone" data-label="KAYDIR">
          <span className="clone__label">KAYDIR</span>
        </span>
      </button>
    </section>
  );
}
