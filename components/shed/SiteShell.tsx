"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import Lenis from "lenis";
import { SiteContext } from "./SiteContext";
import NavOverlay from "./NavOverlay";
import Cursor from "./Cursor";
import Scrollbar from "./Scrollbar";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const PAGE_EASE = "cubic-bezier(.43,.2,.02,1)";

type Leaving = { key: string; node: React.ReactNode; scrollY: number };

/**
 * Global chrome: Lenis smooth scroll, full-screen nav, custom cursor and
 * shed-style page transitions (new page slides up over the old one, which
 * drifts up 15vh under a dark shade).
 */
export default function SiteShell({
  pageKey,
  children,
  bare = false,
}: {
  pageKey: string;
  children: React.ReactNode;
  /** render children without any chrome (e.g. Sanity Studio) */
  bare?: boolean;
}) {
  const router = useRouter();
  const lenis = useRef<Lenis | null>(null);
  const [navOpen, setNavOpenState] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  /* ---------- Lenis ---------- */
  useEffect(() => {
    if (bare) return;
    document.documentElement.classList.add("md-site");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const l = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.current = l;
    (window as any).__lenis = l;
    let raf = 0;
    const loop = (t: number) => {
      l.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis.current = null;
      document.documentElement.classList.remove("md-site");
    };
  }, [bare]);

  /* ---------- nav ---------- */
  const setNavOpen = useCallback((v: boolean) => {
    setNavOpenState(v);
  }, []);
  const toggleNav = useCallback(() => setNavOpenState((v) => !v), []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("nav-is-open", navOpen);
    if (navOpen) lenis.current?.stop();
    else if (!transitioning) lenis.current?.start();
  }, [navOpen, transitioning]);

  /* ---------- page transitions ---------- */
  const scrollAtStart = useRef(0);
  useEffect(() => {
    const onStart = (url: string) => {
      const next = url.split("#")[0];
      const cur = router.asPath.split("#")[0];
      if (next !== cur) scrollAtStart.current = window.scrollY;
    };
    router.events.on("routeChangeStart", onStart);
    return () => router.events.off("routeChangeStart", onStart);
  }, [router]);

  const [state, setState] = useState<{ key: string; leaving: Leaving[] }>({ key: pageKey, leaving: [] });
  const lastNode = useRef<{ key: string; node: React.ReactNode }>({ key: pageKey, node: children });

  // derive leaving layers synchronously so the old page is never unmounted early
  if (!bare && state.key !== pageKey) {
    const prev = lastNode.current;
    setState({
      key: pageKey,
      leaving: [...state.leaving, { key: prev.key, node: prev.node, scrollY: scrollAtStart.current }],
    });
  }

  useEffect(() => {
    lastNode.current = { key: pageKey, node: children };
  });

  const layerRefs = useRef(new Map<string, HTMLDivElement>());
  const animating = useRef(new Set<string>());

  useIso(() => {
    if (bare || state.leaving.length === 0) return;
    const fresh = state.leaving.filter((l) => !animating.current.has(l.key));
    if (!fresh.length) return;
    fresh.forEach((l) => animating.current.add(l.key));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const incoming = layerRefs.current.get(pageKey);
    setTransitioning(true);
    lenis.current?.stop();

    // freeze the old page where it was
    fresh.forEach((l) => {
      const el = layerRefs.current.get(l.key);
      if (!el) return;
      el.style.position = "fixed";
      el.style.left = "0";
      el.style.width = "100%";
      el.style.top = `${-l.scrollY}px`;
      el.style.zIndex = "1";
    });

    // jump document to top for the new page
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);

    const done = () => {
      if (incoming) {
        incoming.style.position = "";
        incoming.style.top = "";
        incoming.style.left = "";
        incoming.style.width = "";
        incoming.style.height = "";
        incoming.style.overflow = "";
        incoming.style.zIndex = "";
        incoming.style.transform = "";
      }
      // close the nav without its slide-down animation
      document.documentElement.classList.add("no-trans");
      setNavOpenState(false);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => document.documentElement.classList.remove("no-trans"))
      );
      fresh.forEach((l) => animating.current.delete(l.key));
      setState((s) => ({ ...s, leaving: s.leaving.filter((x) => !fresh.some((f) => f.key === x.key)) }));
      setTransitioning(false);
      lenis.current?.start();
      window.dispatchEvent(new Event("md:page-enter"));
    };

    if (reduce || !incoming) {
      done();
      return;
    }

    incoming.style.position = "fixed";
    incoming.style.top = "0";
    incoming.style.left = "0";
    incoming.style.width = "100%";
    incoming.style.height = "100lvh";
    incoming.style.overflow = "hidden";
    incoming.style.zIndex = "800";

    const anims: Animation[] = [];
    anims.push(
      incoming.animate([{ transform: "translateY(100lvh)" }, { transform: "translateY(0)" }], {
        duration: 1000,
        easing: PAGE_EASE,
        fill: "both",
      })
    );
    fresh.forEach((l) => {
      const el = layerRefs.current.get(l.key);
      if (!el) return;
      anims.push(
        el.animate([{ transform: "translateY(0)" }, { transform: "translateY(-15vh)" }], {
          duration: 980,
          easing: PAGE_EASE,
          fill: "both",
        })
      );
      const shade = el.querySelector<HTMLElement>(".page-layer__shade");
      if (shade) anims.push(shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: "both" }));
    });
    anims[0].finished.then(() => {
      anims.forEach((a) => a.cancel());
      done();
    });
  }, [state.leaving, pageKey, bare]);

  const ctx = useMemo(
    () => ({ navOpen, setNavOpen, toggleNav, lenis, transitioning }),
    [navOpen, setNavOpen, toggleNav, transitioning]
  );

  if (bare) return <>{children}</>;

  const setRef = (k: string) => (el: HTMLDivElement | null) => {
    if (el) layerRefs.current.set(k, el);
    else layerRefs.current.delete(k);
  };

  return (
    <SiteContext.Provider value={ctx}>
      <NavOverlay />
      {[
        ...state.leaving.map((l) => (
          <div key={l.key} ref={setRef(l.key)} className="page-layer" aria-hidden>
            <div className="page-shell">{l.node}</div>
            <div className="page-layer__shade" />
          </div>
        )),
        <div
          key={pageKey}
          ref={setRef(pageKey)}
          className="page-layer"
          {...(navOpen && !transitioning ? { inert: true as any, "aria-hidden": true } : {})}
        >
          <div className="page-shell">{children}</div>
          <div className="page-layer__shade" />
        </div>,
      ]}
      <Cursor />
      <Scrollbar />
    </SiteContext.Provider>
  );
}
