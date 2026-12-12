"use client";

import React, { useEffect, useRef, useState } from "react";

export default function Scrollbar() {
  const handle = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const h = handle.current;
      if (!h) return;
      const vh = window.innerHeight;
      const dh = document.documentElement.scrollHeight;
      const ratio = vh / dh;
      const size = Math.max(vh * ratio, 60);
      const max = vh - size;
      const p = dh - vh > 0 ? window.scrollY / (dh - vh) : 0;
      h.style.height = `${size}px`;
      h.style.transform = `translateY(${p * max}px)`;
      setActive(dh > vh + 4);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const h = handle.current;
    if (!h) return;
    let startY = 0,
      startScroll = 0;
    const onMove = (e: PointerEvent) => {
      const vh = window.innerHeight;
      const dh = document.documentElement.scrollHeight;
      const size = h.offsetHeight;
      const delta = ((e.clientY - startY) / (vh - size)) * (dh - vh);
      window.scrollTo(0, startScroll + delta);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      h.style.cursor = "grab";
    };
    const onDown = (e: PointerEvent) => {
      startY = e.clientY;
      startScroll = window.scrollY;
      h.style.cursor = "grabbing";
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    };
    h.addEventListener("pointerdown", onDown);
    return () => h.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <div className={`scrollbar ${active ? "scrollbar--active" : ""}`} aria-hidden>
      <div ref={handle} className="scrollbar__handle" />
    </div>
  );
}
