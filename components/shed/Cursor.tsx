"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";

/**
 * Blue circle that follows the pointer over elements with data-cursor="LABEL".
 * data-cursor-small makes it smaller.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [small, setSmall] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let x = window.innerWidth / 2,
      y = window.innerHeight / 2,
      cx = x,
      cy = y,
      raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as Element | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      if (t) {
        setLabel(t.dataset.cursor || "");
        setSmall(t.hasAttribute("data-cursor-small"));
      } else setLabel(null);
    };
    const onLeave = () => setLabel(null);
    const onDown = () => setLabel(null);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    const off = () => setLabel(null);
    router.events.on("routeChangeStart", off);
    return () => router.events.off("routeChangeStart", off);
  }, [router.events]);

  return (
    <div
      ref={ref}
      className={`cursor ${label !== null ? "cursor--visible" : ""} ${small ? "cursor--small" : ""}`}
      aria-hidden
    >
      <div className="cursor__label">
        <span>{label}</span>
      </div>
    </div>
  );
}
