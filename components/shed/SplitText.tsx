"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInView } from "./useInView";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Props = {
  text: string;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  /** words: alternating word slide (paragraphs). chars: alternating char slide (titles). */
  mode?: "words" | "chars";
  /** controlled visibility; when omitted the component observes itself */
  visible?: boolean;
  /** seconds between items */
  stagger?: number;
  /** base delay in seconds */
  delay?: number;
  style?: React.CSSProperties;
  /** keep each word on one line in chars mode (default true) */
  nowrapWords?: boolean;
};

/**
 * shed.design text-splitter: words/chars live in overflow masks and slide in
 * alternating from above and below. Odd lines invert the pattern.
 */
export default function SplitText({
  text,
  as = "div",
  className = "",
  mode = "words",
  visible,
  stagger = 0,
  delay = 0,
  style,
  nowrapWords = true,
}: Props) {
  const [ioRef, inView] = useInView<HTMLElement>({ threshold: 0.2 });
  const rootRef = useRef<HTMLElement | null>(null);
  const [lineOf, setLineOf] = useState<number[] | null>(null);
  const isVisible = visible ?? inView;

  const words = text.split(/\s+/).filter(Boolean);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const masks = Array.from(root.querySelectorAll<HTMLElement>("[data-w]"));
    let line = -1;
    let lastTop = -Infinity;
    const out: number[] = [];
    masks.forEach((m) => {
      const top = m.offsetTop;
      if (top > lastTop + 2) {
        line++;
        lastTop = top;
      }
      out.push(line);
    });
    setLineOf(out);
  }, []);

  useIso(() => {
    measure();
  }, [text, measure]);

  useEffect(() => {
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(measure, 150);
    };
    window.addEventListener("resize", onResize);
    // fonts can shift line breaks
    (document as any).fonts?.ready?.then(measure).catch(() => {});
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
    };
  }, [measure]);

  const Tag = as as any;
  const setRefs = (el: HTMLElement | null) => {
    rootRef.current = el;
    (ioRef as any).current = el;
  };

  let charIndex = 0;

  return (
    <Tag
      ref={setRefs}
      className={`split ${lineOf ? "split--ready" : ""} ${isVisible ? "is-visible" : ""} ${className}`.trim()}
      style={style}
      aria-label={text}
    >
      {words.map((w, wi) => {
        const line = lineOf?.[wi] ?? 0;
        if (mode === "words") {
          const up = (wi + line) % 2 === 0;
          const d = delay + wi * stagger;
          return (
            <React.Fragment key={wi}>
              <span className="split__mask" data-w aria-hidden>
                <span
                  className={`split__word ${up ? "is-up" : "is-down"}`}
                  style={d ? { transitionDelay: `${d}s` } : undefined}
                >
                  {w}
                </span>
              </span>
              {wi < words.length - 1 ? " " : null}
            </React.Fragment>
          );
        }
        // chars
        const chars = Array.from(w);
        return (
          <React.Fragment key={wi}>
            <span
              data-w
              aria-hidden
              style={{ display: "inline-flex", whiteSpace: nowrapWords ? "nowrap" : undefined }}
            >
              {chars.map((c, ci) => {
                const idx = charIndex++;
                const up = idx % 2 === 0;
                const d = delay + idx * stagger;
                return (
                  <span className="split__mask" key={ci}>
                    <span
                      className={`split__char ${up ? "is-up" : "is-down"}`}
                      style={d ? { transitionDelay: `${d}s` } : undefined}
                    >
                      {c}
                    </span>
                  </span>
                );
              })}
            </span>
            {wi < words.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}
