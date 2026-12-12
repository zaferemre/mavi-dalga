import React, { useCallback, useEffect, useRef, useState } from "react";
import Reveal from "../shed/Reveal";
import { ArrowIcon, TitlePill } from "../shed/ui";
import { FALLBACK_THUMB, parseIssue, thumbSrc } from "./utils";
import styles from "./Arsiv.module.css";

const pad = (n) => String(n).padStart(2, "0");

/**
 * shed "INDEX" view: full-width rows with hairline rules, big display names,
 * and the hovered issue's cover floating next to the cursor.
 */
export default function ArchiveIndex({ magazines, broken, onBroken }) {
  const [active, setActive] = useState(null);
  const preview = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0, init: false });
  const raf = useRef(0);

  const place = useCallback((immediate) => {
    const el = preview.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = vw * 0.045;
    let x = target.current.x + gap;
    if (x + w > vw - 12) x = target.current.x - gap - w;
    let y = target.current.y - h / 2;
    y = Math.max(12, Math.min(vh - h - 12, y));
    const p = pos.current;
    if (immediate || !p.init) {
      p.x = x;
      p.y = y;
      p.init = true;
    } else {
      p.x += (x - p.x) * 0.14;
      p.y += (y - p.y) * 0.14;
    }
    el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
  }, []);

  const loop = useCallback(() => {
    place(false);
    raf.current = requestAnimationFrame(loop);
  }, [place]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onEnter = (e) => {
    target.current = { x: e.clientX, y: e.clientY };
    place(true);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(loop);
  };
  const onMove = (e) => {
    target.current = { x: e.clientX, y: e.clientY };
  };
  const onLeave = () => {
    setActive(null);
    cancelAnimationFrame(raf.current);
    pos.current.init = false;
  };

  return (
    <div className={styles.index}>
      <ul className={styles.rows} onMouseEnter={onEnter} onMouseMove={onMove} onMouseLeave={onLeave}>
        {magazines.map((m, i) => {
          const issue = parseIssue(m.name);
          return (
            <Reveal as="li" key={m.url || i} className={styles.rowItem} threshold={0.2}>
              <a
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.row}
                data-cursor="İNDİR"
                aria-label={`${issue.full} sayısını PDF olarak aç (yeni sekmede)`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(null)}
              >
                <span className={`${styles.rowNum} t-pill-m`}>{pad(i + 1)}</span>
                <span className={`${styles.rowName} t-h5`}>
                  <span className={styles.rowNameInner} style={{ transitionDelay: `${Math.min(i, 6) * 0.04}s` }}>
                    {issue.short}
                  </span>
                </span>
                <span className={styles.rowMeta}>
                  {issue.excerpt ? (
                    <TitlePill size="m" className={styles.rowTitlePill}>
                      {issue.title}
                    </TitlePill>
                  ) : null}
                  <TitlePill size="m" fill="light">
                    PDF
                  </TitlePill>
                  <span className={styles.rowArrow} aria-hidden>
                    <ArrowIcon />
                  </span>
                </span>
              </a>
            </Reveal>
          );
        })}
      </ul>

      <div ref={preview} className={styles.preview} aria-hidden>
        {magazines.map((m, i) => (
          <div key={m.url || i} className={`${styles.previewFig} ${active === i ? styles.previewFigOn : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={broken[i] ? FALLBACK_THUMB : thumbSrc(m.thumbnail, 384)}
              alt=""
              loading="lazy"
              onError={() => onBroken(i)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArchiveIndexSkeleton({ rows = 8 }) {
  return (
    <ul className={styles.rows} aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className={styles.rowItem}>
          <div className={styles.rowSkel} style={{ width: `${40 + ((i * 17) % 30)}%` }} />
        </li>
      ))}
    </ul>
  );
}
