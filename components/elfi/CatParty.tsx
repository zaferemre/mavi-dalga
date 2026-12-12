"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  PiArrowLeftBold,
  PiBroomBold,
  PiCatBold,
  PiConfettiBold,
  PiCrosshairBold,
  PiCursorClickBold,
  PiFishSimpleFill,
  PiHeartFill,
  PiMoonStarsBold,
  PiPawPrintFill,
  PiPlanetBold,
  PiSparkleBold,
  PiSpeakerHighBold,
  PiSpeakerSlashBold,
  PiTelevisionSimpleBold,
} from "react-icons/pi";
import type { IconType } from "react-icons";
import { horn, meow, pop, startPurr } from "./catAudio";
import s from "./CatParty.module.css";

/* =====================================================================
   FAKİR PARTİSİ — Mavi Dalga's deeply unnecessary cat celebration.
   A tiny physics engine, a synthesized cat, a petting station with
   googly eyes, a fake operating system and a secret mode.
   ===================================================================== */

const FACE_SRC = "/fakir-face.webp";
const PORTRAIT_SRC = "/fakir-portrait.jpg";
const MAX_HEADS = 64;
const HAT_COLORS = ["#ffc700", "#6ccaff", "#f48502", "#ff5fa2", "#7CFFB2", "#ffffff"];
const CONFETTI = ["#ffc700", "#6ccaff", "#f48502", "#ff5fa2", "#ffffff", "#3b15eb"];
const BUBBLES = ["miyav!", "MİYAV", "mrrr?", "mama?", "hı?", "...", "MİYAAAV", "beni bırak", "ben kral", "prr"];
const SECRET = "fakir";
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

type Head = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  hat: string;
  squish: number;
  bubble: string | null;
  bubbleT: number;
  lastWall: number;
  lastWallSide: string;
};
type Particle = {
  kind: "confetti" | "paw" | "fish" | "heart";
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  color: string;
  life: number;
  max: number;
  size: number;
};

type Stats = { heads: number; meows: number; walls: number; corners: number; purrMax: number; fps: number };

const PURR_LINES: [number, string][] = [
  [0, "Fakir sizi henüz fark etmedi."],
  [15, "Fakir bir kulağını oynattı."],
  [35, "Fakir göz kırpmayı düşündü. Vazgeçti."],
  [55, "Hafif bir mırlama tespit edildi."],
  [75, "Mırlama seviyesi kritik eşiğe yaklaşıyor."],
  [95, "MAKSİMUM MIRLAMA. Fakir yine de etkilenmedi."],
];

const TICKER = [
  "Günlük uyku: 18 saat",
  "Mama talebi: her 7 dakikada bir",
  "Masadan düşürülen eşya: 43",
  "Umursama seviyesi: %0",
  "Kutuya sığma başarısı: %100",
  "Sabah 4 koşusu: tamamlandı",
  "Kalbimizdeki yer: sonsuz",
];

export default function CatParty() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heads = useRef<Head[]>([]);
  const particles = useRef<Particle[]>([]);
  const face = useRef<HTMLImageElement | null>(null);
  // fish + heart sprites rendered from the Phosphor icons (no emoji glyphs)
  const fishSrc = useRef<HTMLSpanElement>(null);
  const heartSrc = useRef<HTMLSpanElement>(null);
  const sprites = useRef<{ fish: HTMLImageElement | null; heart: HTMLImageElement | null }>({ fish: null, heart: null });
  const pointer = useRef({ x: -999, y: -999, inside: false, lastPawX: 0, lastPawY: 0 });
  const nextId = useRef(1);
  const statsRef = useRef<Stats>({ heads: 0, meows: 0, walls: 0, corners: 0, purrMax: 0, fps: 60 });
  const opts = useRef({ gravity: true, laser: false, disco: false, sound: false, fakirMode: 0, reduce: false });

  const [stats, setStats] = useState<Stats>(statsRef.current);
  const [gravity, setGravity] = useState(true);
  const [laser, setLaser] = useState(false);
  const [disco, setDisco] = useState(false);
  const [sound, setSound] = useState(false);
  const [fakirMode, setFakirMode] = useState(false);
  const [toast, setToast] = useState<{ text: string; Icon?: IconType } | null>(null);
  const [purr, setPurr] = useState(0);
  const purrRef = useRef(0);
  const purrAudio = useRef<ReturnType<typeof startPurr>>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const [eyes, setEyes] = useState({ x: 0, y: 0 });
  const maxedRef = useRef(false);

  useEffect(() => {
    opts.current.gravity = gravity;
    opts.current.laser = laser;
    opts.current.disco = disco;
    opts.current.sound = sound;
  }, [gravity, laser, disco, sound]);

  // important announcements hold the toast for a moment so chatter can't overwrite them
  const toastHold = useRef(0);
  const say = useCallback((t: string, Icon?: IconType, hold = 0) => {
    const now = Date.now();
    if (now < toastHold.current && !hold) return;
    if (hold) toastHold.current = now + hold;
    setToast({ text: t, Icon });
    window.clearTimeout((say as any)._t);
    (say as any)._t = window.setTimeout(() => setToast(null), 2600);
  }, []);

  /* ---------- particles ---------- */
  const burst = useCallback((x: number, y: number, n = 60, kind: Particle["kind"] = "confetti") => {
    const ps = particles.current;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 250 + Math.random() * 650;
      ps.push({
        kind,
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 300,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 14,
        color: CONFETTI[(Math.random() * CONFETTI.length) | 0],
        life: 0,
        max: 1.6 + Math.random() * 1.2,
        size: kind === "heart" ? 14 + Math.random() * 10 : 6 + Math.random() * 7,
      });
    }
    if (ps.length > 900) ps.splice(0, ps.length - 900);
  }, []);

  /* ---------- heads ---------- */
  const headRadius = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return Math.max(30, Math.min(68, Math.min(w, h) * 0.075));
  };

  const spawn = useCallback(
    (x: number, y: number, opts2: { vx?: number; vy?: number; quiet?: boolean } = {}) => {
      const list = heads.current;
      if (list.length >= MAX_HEADS) {
        list.shift();
        say("Fakir limiti aşıldı. En eski Fakir uyumaya gitti.", PiMoonStarsBold);
      }
      const r = headRadius() * (0.75 + Math.random() * 0.5) * (opts.current.fakirMode ? 1.7 : 1);
      list.push({
        id: nextId.current++,
        x,
        y,
        vx: opts2.vx ?? (Math.random() - 0.5) * 900,
        vy: opts2.vy ?? -300 - Math.random() * 600,
        r,
        rot: (Math.random() - 0.5) * 0.6,
        vr: (Math.random() - 0.5) * 4,
        hat: HAT_COLORS[(Math.random() * HAT_COLORS.length) | 0],
        squish: 0,
        bubble: opts2.quiet ? null : BUBBLES[(Math.random() * BUBBLES.length) | 0],
        bubbleT: 1.6,
        lastWall: 0,
        lastWallSide: "",
      });
      if (!opts2.quiet) {
        statsRef.current.meows++;
        if (opts.current.sound) meow(0.85 + Math.random() * 0.4);
      }
    },
    [say]
  );

  useEffect(() => {
    const toImg = (holder: HTMLSpanElement | null, color: string) => {
      const svg = holder?.querySelector("svg");
      if (!svg) return null;
      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", "96");
      clone.setAttribute("height", "96");
      clone.setAttribute("color", color);
      clone.setAttribute("style", `color:${color}`);
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
      return img;
    };
    sprites.current = { fish: toImg(fishSrc.current, "#6ccaff"), heart: toImg(heartSrc.current, "#ff5fa2") };
  }, []);

  /* ---------- canvas engine ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    opts.current.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const img = new Image();
    img.src = FACE_SRC;
    img.decoding = "async";
    face.current = img;

    // canvas can't read CSS variables: resolve the site font once
    const fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue("--font-sans").trim() || "Inter, system-ui, sans-serif";

    let w = 0,
      h = 0,
      dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    // opening act: a few Fakirs drop in
    const intro = window.setTimeout(() => {
      const n = window.innerWidth < 700 ? 4 : 7;
      for (let i = 0; i < n; i++)
        window.setTimeout(
          () => spawn(((i + 0.5) / n) * window.innerWidth, -80, { vx: (Math.random() - 0.5) * 300, vy: 200, quiet: true }),
          i * 140
        );
    }, 350);

    let last = performance.now();
    let raf = 0;
    let fpsAcc = 0,
      fpsFrames = 0,
      statT = 0,
      lastCornerToast = -10000;

    const drawHat = (r: number, color: string) => {
      const baseY = -r * 0.78;
      const hw = r * 0.48;
      const hh = r * 1.05;
      c.save();
      c.translate(r * 0.12, 0);
      c.rotate(0.18);
      c.beginPath();
      c.moveTo(-hw, baseY);
      c.lineTo(hw, baseY);
      c.lineTo(0, baseY - hh);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 4; i++) {
        const yy = baseY - (i + 0.6) * (hh / 4);
        c.fillRect(-hw, yy, hw * 2, hh / 12);
      }
      c.restore();
      c.beginPath();
      c.arc(0, baseY - hh, r * 0.13, 0, Math.PI * 2);
      c.fillStyle = "#fff";
      c.fill();
      c.restore();
    };

    const drawPaw = (x: number, y: number, size: number, rot: number, alpha: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.globalAlpha = alpha;
      c.fillStyle = "#ffd6e7";
      c.beginPath();
      c.ellipse(0, size * 0.35, size * 0.55, size * 0.45, 0, 0, Math.PI * 2);
      c.fill();
      [
        [-0.55, -0.25],
        [-0.2, -0.55],
        [0.2, -0.55],
        [0.55, -0.25],
      ].forEach(([tx, ty]) => {
        c.beginPath();
        c.ellipse(tx * size, ty * size, size * 0.2, size * 0.25, 0, 0, Math.PI * 2);
        c.fill();
      });
      c.restore();
    };

    const drawBubble = (x: number, y: number, text: string, alpha: number) => {
      c.save();
      c.globalAlpha = alpha;
      c.font = `700 ${Math.max(13, Math.min(18, w * 0.012))}px ${fontFamily}`;
      const tw = c.measureText(text).width;
      const bw = tw + 18,
        bh = 28;
      const bx = x - bw / 2,
        by = y - bh;
      c.fillStyle = "#fff";
      c.beginPath();
      (c as any).roundRect ? (c as any).roundRect(bx, by, bw, bh, 14) : c.rect(bx, by, bw, bh);
      c.fill();
      c.beginPath();
      c.moveTo(x - 6, by + bh - 1);
      c.lineTo(x + 2, by + bh + 8);
      c.lineTo(x + 6, by + bh - 1);
      c.fill();
      c.fillStyle = "#1c1c1c";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, x, by + bh / 2 + 1);
      c.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      fpsAcc += dt;
      fpsFrames++;
      statT += dt;

      const o = opts.current;
      const g = o.gravity ? 1900 : 0;
      const list = heads.current;
      const P = pointer.current;

      // integrate
      for (const hd of list) {
        if (o.laser && P.inside) {
          const dx = P.x - hd.x,
            dy = P.y - hd.y;
          const d = Math.hypot(dx, dy) || 1;
          const pull = 2600;
          hd.vx += (dx / d) * pull * dt + (Math.random() - 0.5) * 900 * dt;
          hd.vy += (dy / d) * pull * dt + (Math.random() - 0.5) * 900 * dt;
          hd.vx *= 0.985;
          hd.vy *= 0.985;
        } else {
          hd.vy += g * dt;
          if (!o.gravity) {
            hd.vx *= 0.999;
            hd.vy *= 0.999;
          }
        }
        hd.x += hd.vx * dt;
        hd.y += hd.vy * dt;
        // weeble-wobble: heads spin when hit but always try to sit upright (party hats up!)
        hd.vr += -hd.rot * 26 * dt;
        hd.vr *= Math.pow(0.05, dt);
        hd.rot = Math.max(-0.9, Math.min(0.9, hd.rot + hd.vr * dt));
        hd.squish *= Math.pow(0.0005, dt);
        if (hd.bubble) {
          hd.bubbleT -= dt;
          if (hd.bubbleT <= 0) hd.bubble = null;
        }

        // walls
        const e = 0.78;
        const hit = (side: string, speed: number) => {
          const t = now;
          const vertical = side === "t" || side === "b";
          const prevVertical = hd.lastWallSide === "t" || hd.lastWallSide === "b";
          // a real DVD corner: fast hit on a side wall and the floor/ceiling within 90 ms
          if (t - hd.lastWall < 90 && hd.lastWallSide && vertical !== prevVertical && speed > 350) {
            statsRef.current.corners++;
            burst(hd.x, hd.y, 80);
            if (t - lastCornerToast > 4000) {
              lastCornerToast = t;
              if (o.sound) horn();
              say("KÖŞE VURUŞU! Fakir DVD logosu oldu.", PiTelevisionSimpleBold);
            }
          }
          hd.lastWall = t;
          hd.lastWallSide = side;
          statsRef.current.walls++;
        };
        if (hd.x - hd.r < 0) {
          hd.x = hd.r;
          if (hd.vx < -60) hit("l", -hd.vx);
          hd.vx = Math.abs(hd.vx) * e;
          hd.vr += hd.vy * 0.002;
        } else if (hd.x + hd.r > w) {
          hd.x = w - hd.r;
          if (hd.vx > 60) hit("r", hd.vx);
          hd.vx = -Math.abs(hd.vx) * e;
          hd.vr -= hd.vy * 0.002;
        }
        if (hd.y + hd.r > h) {
          hd.y = h - hd.r;
          if (hd.vy > 220) {
            hd.squish = Math.min(1, hd.vy / 1600);
            hit("b", hd.vy);
            if (o.sound && hd.vy > 700) pop(0.6);
          }
          hd.vy = -Math.abs(hd.vy) * e;
          hd.vx *= 0.96;
          hd.vr += (hd.vx / hd.r) * 0.25;
          if (Math.abs(hd.vy) < 40) hd.vy = 0;
        } else if (hd.y - hd.r < 0 && hd.vy < 0) {
          if (hd.y < -hd.r * 3) {
            // still falling in from above
          } else {
            hd.y = hd.r;
            if (hd.vy < -60) hit("t", -hd.vy);
            hd.vy = Math.abs(hd.vy) * e;
          }
        }
      }

      // head-to-head collisions (n is small, O(n²) is fine and very over-engineered)
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i],
            b = list[j];
          const dx = b.x - a.x,
            dy = b.y - a.y;
          const min = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < min * min) {
            const d = Math.sqrt(d2);
            const nx = dx / d,
              ny = dy / d;
            const overlap = (min - d) / 2;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              const ma = a.r * a.r,
                mb = b.r * b.r;
              const imp = (-(1 + 0.82) * rv) / (1 / ma + 1 / mb);
              a.vx -= (imp / ma) * nx;
              a.vy -= (imp / ma) * ny;
              b.vx += (imp / mb) * nx;
              b.vy += (imp / mb) * ny;
              a.vr -= rv * 0.004;
              b.vr += rv * 0.004;
              if (-rv > 500) {
                a.squish = b.squish = 0.5;
                if (o.sound) pop(0.4);
              }
            }
          }
        }
      }

      // fakir mode: fish rain
      if (o.fakirMode > 0) {
        o.fakirMode -= dt;
        if (Math.random() < 0.5)
          particles.current.push({
            kind: "fish",
            x: Math.random() * w,
            y: -30,
            vx: (Math.random() - 0.5) * 60,
            vy: 200 + Math.random() * 250,
            rot: Math.random(),
            vr: (Math.random() - 0.5) * 3,
            color: "",
            life: 0,
            max: 5,
            size: 22 + Math.random() * 20,
          });
        if (o.fakirMode <= 0) setFakirMode(false);
      }

      // particles
      const ps = particles.current;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life += dt;
        if (p.life > p.max) {
          ps.splice(i, 1);
          continue;
        }
        if (p.kind === "confetti" || p.kind === "heart") {
          p.vy += 900 * dt;
          p.vx *= 0.99;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      }

      /* ----- draw ----- */
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);

      for (const p of ps) {
        const alpha = 1 - p.life / p.max;
        if (p.kind === "paw") {
          drawPaw(p.x, p.y, p.size, p.rot, alpha * 0.7);
        } else if (p.kind === "fish" || p.kind === "heart") {
          c.save();
          c.globalAlpha = Math.min(1, alpha * 1.5);
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          const sp = p.kind === "fish" ? sprites.current.fish : sprites.current.heart;
          if (sp && sp.complete) c.drawImage(sp, -p.size / 2, -p.size / 2, p.size, p.size);
          c.restore();
        } else {
          c.save();
          c.globalAlpha = Math.min(1, alpha * 1.5);
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.fillStyle = p.color;
          c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          c.restore();
        }
      }

      const im = face.current;
      for (const hd of list) {
        c.save();
        c.translate(hd.x, hd.y);
        c.rotate(hd.rot);
        const sq = hd.squish * 0.28;
        c.scale(1 + sq, 1 - sq);
        // shadow ring
        c.beginPath();
        c.arc(0, 0, hd.r + 2.5, 0, Math.PI * 2);
        c.fillStyle = "rgba(255,255,255,.95)";
        c.fill();
        if (im && im.complete && im.naturalWidth) c.drawImage(im, -hd.r, -hd.r, hd.r * 2, hd.r * 2);
        drawHat(hd.r, hd.hat);
        c.restore();
        if (hd.bubble) drawBubble(hd.x, hd.y - hd.r * 1.9, hd.bubble, Math.min(1, hd.bubbleT * 2));
      }

      // laser dot
      if (o.laser && P.inside) {
        const pulse = 7 + Math.sin(now / 60) * 2;
        c.beginPath();
        c.arc(P.x, P.y, pulse * 2.4, 0, Math.PI * 2);
        c.fillStyle = "rgba(255,0,40,.18)";
        c.fill();
        c.beginPath();
        c.arc(P.x, P.y, pulse, 0, Math.PI * 2);
        c.fillStyle = "#ff1530";
        c.fill();
      }

      if (statT > 0.25) {
        statsRef.current.heads = list.length;
        statsRef.current.fps = Math.round(fpsFrames / fpsAcc);
        fpsAcc = 0;
        fpsFrames = 0;
        statT = 0;
        setStats({ ...statsRef.current });
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(intro);
      window.removeEventListener("resize", resize);
    };
  }, [spawn, burst, say]);

  /* ---------- pointer: spawn on click, paw trail ---------- */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const P = pointer.current;
      P.x = e.clientX;
      P.y = e.clientY;
      P.inside = true;
      const dx = P.x - P.lastPawX,
        dy = P.y - P.lastPawY;
      if (Math.hypot(dx, dy) > 46 && !opts.current.reduce) {
        particles.current.push({
          kind: "paw",
          x: P.x,
          y: P.y,
          vx: 0,
          vy: 0,
          rot: Math.atan2(dy, dx) + Math.PI / 2,
          vr: 0,
          color: "",
          life: 0,
          max: 1.1,
          size: 9,
        });
        P.lastPawX = P.x;
        P.lastPawY = P.y;
      }
    };
    const onLeave = () => (pointer.current.inside = false);
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest("button, a, input, [data-no-spawn]")) return;
      spawn(e.clientX, e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [spawn]);

  /* ---------- secret mode: type "fakir" or the Konami code ---------- */
  const activateFakirMode = useCallback(() => {
    opts.current.fakirMode = 10;
    setFakirMode(true);
    heads.current.forEach((hd) => (hd.r *= 1.6));
    burst(window.innerWidth / 2, window.innerHeight / 2, 160);
    if (opts.current.sound) {
      horn();
      meow(0.7);
    }
    say("FAKİR MODU AÇILDI (10 saniye boyunca her şey Fakir)", PiFishSimpleFill, 3000);
    window.setTimeout(() => heads.current.forEach((hd) => (hd.r = Math.min(hd.r / 1.6, 90))), 10000);
  }, [burst, say]);

  useEffect(() => {
    let typed = "";
    let k = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element)?.closest?.("input, textarea")) return;
      typed = (typed + e.key.toLocaleLowerCase("tr-TR")).slice(-SECRET.length);
      if (typed === SECRET) activateFakirMode();
      k = e.key === KONAMI[k] ? k + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (k === KONAMI.length) {
        k = 0;
        activateFakirMode();
      }
      if (e.key === " " && !(e.target as Element)?.closest?.("button, a")) {
        e.preventDefault();
        spawn(Math.random() * window.innerWidth, window.innerHeight * 0.3);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activateFakirMode, spawn]);

  /* ---------- petting station ---------- */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const decay = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (purrRef.current > 0) {
        purrRef.current = Math.max(0, purrRef.current - dt * 7);
        setPurr(purrRef.current);
        purrAudio.current?.set(purrRef.current / 100);
        if (purrRef.current < 80) maxedRef.current = false;
      }
      raf = requestAnimationFrame(decay);
    };
    raf = requestAnimationFrame(decay);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (sound && !purrAudio.current) purrAudio.current = startPurr();
    if (!sound && purrAudio.current) {
      purrAudio.current.stop();
      purrAudio.current = null;
    }
  }, [sound]);
  useEffect(() => () => purrAudio.current?.stop(), []);

  const lastPet = useRef({ x: 0, y: 0 });
  const onPet = (e: React.PointerEvent) => {
    const dx = e.clientX - lastPet.current.x,
      dy = e.clientY - lastPet.current.y;
    lastPet.current = { x: e.clientX, y: e.clientY };
    const dist = Math.min(60, Math.hypot(dx, dy));
    purrRef.current = Math.min(100, purrRef.current + dist * 0.09);
    setPurr(purrRef.current);
    purrAudio.current?.set(purrRef.current / 100);
    if (purrRef.current > statsRef.current.purrMax) statsRef.current.purrMax = Math.round(purrRef.current);
    if (Math.random() < dist / 400)
      particles.current.push({
        kind: "heart",
        x: e.clientX + (Math.random() - 0.5) * 40,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 120,
        vy: -260 - Math.random() * 200,
        rot: (Math.random() - 0.5) * 0.6,
        vr: 0,
        color: "",
        life: 0,
        max: 1.4,
        size: 18,
      });
    if (purrRef.current >= 99.5 && !maxedRef.current) {
      maxedRef.current = true;
      burst(e.clientX, e.clientY, 140);
      if (opts.current.sound) horn();
      say("MAKSİMUM MIRLAMA! Fakir bunu kimseye söylemeyecek.", PiConfettiBold, 3000);
    }
  };

  // googly eyes follow the pointer
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = portraitRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2,
        cy = r.top + r.height * 0.48;
      const dx = e.clientX - cx,
        dy = e.clientY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 300);
      setEyes({ x: (dx / d) * k, y: (dy / d) * k });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const purrLine = [...PURR_LINES].reverse().find(([min]) => purr >= min)?.[1] ?? PURR_LINES[0][1];

  /* ---------- controls ---------- */
  const doMeow = () => {
    spawn(window.innerWidth * (0.2 + Math.random() * 0.6), window.innerHeight * 0.25);
    if (!opts.current.sound) say("Ses kapalı. Fakir sessizce miyavladı.", PiSpeakerSlashBold);
  };
  const clearAll = () => {
    const n = heads.current.length;
    heads.current.forEach((hd) => burst(hd.x, hd.y, 10));
    heads.current = [];
    say(n ? `${n} Fakir uyumaya gönderildi.` : "Ortada Fakir yok. Şüpheli.", PiMoonStarsBold);
  };

  return (
    <div className={`${s.party} ${disco ? s.disco : ""} ${fakirMode ? s.fakirMode : ""}`}>
      <div className={s.lights} aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <canvas ref={canvasRef} className={s.canvas} aria-hidden />
      <span ref={fishSrc} hidden aria-hidden>
        <PiFishSimpleFill />
      </span>
      <span ref={heartSrc} hidden aria-hidden>
        <PiHeartFill />
      </span>

      {/* ---------- hero ---------- */}
      <header className={s.top}>
        <Link href="/" className={s.logo} data-no-spawn>
          mavi dalga.
        </Link>
        <span className={s.topPill}>GİZLİ SAYFA · KİMSEYE SÖYLEME</span>
      </header>

      <section className={s.hero}>
        <div className={s.ballWrap} aria-hidden>
          <span className={s.string} />
          <div className={s.ball}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={FACE_SRC} alt="" />
            <span className={s.mirror} />
          </div>
        </div>
        <h1 className={s.title} aria-label="Fakir Partisi">
          {"FAKİR".split("").map((ch, i) => (
            <span key={`a${i}`} style={{ animationDelay: `${i * 0.09}s` }}>
              {ch}
            </span>
          ))}
          <br />
          {"PARTİSİ".split("").map((ch, i) => (
            <span key={`b${i}`} style={{ animationDelay: `${0.45 + i * 0.09}s` }}>
              {ch}
            </span>
          ))}
        </h1>
        <p className={s.lead}>
          Mavi Dalga&apos;nın resmi olmayan, gayri ciddi ve son derece önemli kedi kutlaması. Onur konuğu: Fakir. Fakir
          gelmeyi kabul etmedi ama yine de buradayız.
        </p>
        <p className={s.hint}>
          <PiCursorClickBold aria-hidden className={s.inlineIcon} />
          Ekrana tıkla, Fakir üret · Boşluk tuşu da olur · Bir de &quot;fakir&quot; yazmayı dene
        </p>
      </section>

      {/* ---------- ticker ---------- */}
      <div className={s.ticker} aria-hidden>
        <div className={s.tickerTrack}>
          {[0, 1].map((k) => (
            <span key={k}>
              {TICKER.map((t) => (
                <React.Fragment key={t}>
                  <b>{t}</b>
                  <i>
                    <PiPawPrintFill aria-hidden />
                  </i>
                </React.Fragment>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- petting station ---------- */}
      <section className={s.station}>
        <div className={s.stationText}>
          <span className={s.pill}>OKŞAMA İSTASYONU</span>
          <h2 className={s.h2}>Fakir&apos;i okşa.</h2>
          <p className={s.copy}>
            İmleci (ya da parmağını) fotoğrafın üzerinde gezdir. Bilimsel olarak kalibre edilmiş Mırlama-metre
            tepkiyi ölçecek. {sound ? "Sesi açık: mırlamayı duyabilirsin." : "Sesi açarsan mırlamayı da duyarsın."}
          </p>
          <div className={s.meter} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(purr)} aria-label="Mırlama-metre">
            <div className={s.meterFill} style={{ transform: `scaleX(${purr / 100})` }} />
            <span className={s.meterLabel}>MIRLAMA-METRE · %{Math.round(purr)}</span>
          </div>
          <p className={s.verdict} aria-live="polite">
            {purrLine}
          </p>
        </div>

        <div
          ref={portraitRef}
          className={`${s.portrait} ${purr > 60 ? s.portraitHappy : ""}`}
          onPointerMove={onPet}
          data-no-spawn
          style={{ touchAction: "none" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PORTRAIT_SRC} alt="Fakir, gri bir İngiliz kısa tüylü kedi, kameraya hiç etkilenmemiş bir ifadeyle bakıyor." />
          {[
            { left: "37.1%", top: "48.1%" },
            { left: "62.5%", top: "47.2%" },
          ].map((pos, i) => (
            <span key={i} className={s.eye} style={pos} aria-hidden>
              <span className={s.pupil} style={{ transform: `translate(${eyes.x * 34}%, ${eyes.y * 34}%)` }} />
            </span>
          ))}
          <span className={s.caption}>FAKİR · BAŞ EDİTÖR (KENDİNCE)</span>
        </div>
      </section>

      {/* ---------- Fakir OS ---------- */}
      <section className={s.osWrap}>
        <div className={s.os} aria-live="off">
          <div className={s.osBar}>
            <span />
            <span />
            <span />
            <b>fakir-os v9.0 — parti çekirdeği</b>
          </div>
          <pre className={s.osBody}>
{`> sistem durumu ............ PARTİ
> aktif fakir sayısı ....... ${String(stats.heads).padStart(3, " ")}
> toplam miyav ............. ${String(stats.meows).padStart(3, " ")}
> duvara çarpma ............ ${String(stats.walls).padStart(5, " ")}
> köşe vuruşu (dvd) ........ ${String(stats.corners).padStart(3, " ")}
> mırlama rekoru ........... %${stats.purrMax}
> yerçekimi ................ ${gravity ? "AÇIK" : "KAPALI (uzay fakiri)"}
> lazer .................... ${laser ? "AKTİF — kovalamaca başladı" : "beklemede"}
> fakir modu ............... ${fakirMode ? "!!! AÇIK !!!" : "gizli"}
> fps ...................... ${stats.fps}
> umursama seviyesi ........ %0 (sabit, değiştirilemez)`}
          </pre>
        </div>
      </section>

      {/* ---------- footer ---------- */}
      <footer className={s.footer}>
        <Link href="/" className={s.btn} data-no-spawn>
          <PiArrowLeftBold aria-hidden className={s.inlineIcon} /> MAVİ DALGA&apos;YA DÖN
        </Link>
        <p className={s.small}>Bu sayfanın yapımında hiçbir kedi zarar görmedi. Fakir izin vermedi, biz yine de yaptık.</p>
      </footer>

      {/* ---------- control dock ---------- */}
      <nav className={s.dock} aria-label="Parti kontrolleri" data-no-spawn>
        <button type="button" onClick={doMeow}>
          <PiCatBold aria-hidden /> MİYAV
        </button>
        <button type="button" aria-pressed={laser} onClick={() => setLaser((v) => !v)}>
          <PiCrosshairBold aria-hidden /> LAZER
        </button>
        <button type="button" aria-pressed={!gravity} onClick={() => setGravity((v) => !v)}>
          <PiPlanetBold aria-hidden /> {gravity ? "YERÇEKİMİ" : "UZAY"}
        </button>
        <button type="button" aria-pressed={disco} onClick={() => setDisco((v) => !v)}>
          <PiSparkleBold aria-hidden /> DİSKO
        </button>
        <button type="button" aria-pressed={sound} onClick={() => setSound((v) => !v)}>
          {sound ? <PiSpeakerHighBold aria-hidden /> : <PiSpeakerSlashBold aria-hidden />} {sound ? "SES AÇIK" : "SES"}
        </button>
        <button type="button" onClick={clearAll}>
          <PiBroomBold aria-hidden /> TEMİZLE
        </button>
      </nav>

      <div className={`${s.toast} ${toast ? s.toastOn : ""}`} role="status" aria-live="polite">
        {toast?.Icon ? <toast.Icon aria-hidden className={s.toastIcon} /> : null}
        {toast?.text}
      </div>
    </div>
  );
}
