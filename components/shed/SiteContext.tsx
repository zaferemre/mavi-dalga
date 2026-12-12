"use client";

import React, { createContext, useContext } from "react";
import type Lenis from "lenis";

export type SiteCtx = {
  navOpen: boolean;
  setNavOpen: (v: boolean) => void;
  toggleNav: () => void;
  lenis: React.MutableRefObject<Lenis | null>;
  /** true while a page transition is running */
  transitioning: boolean;
};

export const SiteContext = createContext<SiteCtx | null>(null);

export function useSite(): SiteCtx {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    // allow components to render outside the shell (e.g. studio)
    return {
      navOpen: false,
      setNavOpen: () => {},
      toggleNav: () => {},
      lenis: { current: null },
      transitioning: false,
    };
  }
  return ctx;
}

/** Scroll helper that uses Lenis when present. */
export function scrollToY(
  lenis: Lenis | null,
  target: number | string | HTMLElement,
  opts: { immediate?: boolean; offset?: number } = {}
) {
  if (lenis) {
    lenis.scrollTo(target as any, {
      immediate: opts.immediate,
      offset: opts.offset ?? 0,
      duration: 1.4,
    });
    return;
  }
  let top = 0;
  if (typeof target === "number") top = target;
  else {
    const node = typeof target === "string" ? (document.querySelector(target) as HTMLElement | null) : target;
    if (node) top = node.getBoundingClientRect().top + window.scrollY;
  }
  window.scrollTo({ top: top + (opts.offset ?? 0), behavior: opts.immediate ? "auto" : "smooth" });
}
