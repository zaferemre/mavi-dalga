import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import ListItem from "./shed/ListItem";
import Reveal from "./shed/Reveal";
import { Btn } from "./shed/ui";
import { scrollToY, useSite } from "./shed/SiteContext";
import ArchiveIndex, { ArchiveIndexSkeleton } from "./arsiv/ArchiveIndex";
import ViewToggle from "./arsiv/ViewToggle";
import ScrollTopButton from "./arsiv/ScrollTopButton";
import { FALLBACK_THUMB, parseIssue, thumbSrc } from "./arsiv/utils";
import styles from "./arsiv/Arsiv.module.css";

const PAGE_EASE = [0.43, 0.2, 0.02, 1];
const OUT_EASE = [0.14, 1, 0.34, 1];

const SkeletonCard = () => (
  <div className={styles.cell} aria-hidden>
    <div className={styles.skel}>
      <div className={styles.skelFig} />
      <div className={styles.skelLine} />
    </div>
  </div>
);

const StateBlock = ({ title, copy, onRetry }) => (
  <div className={styles.state} role={onRetry ? "alert" : "status"}>
    <p className="t-p3">{title}</p>
    {copy ? <p className={`${styles.stateCopy} t-body-alt`}>{copy}</p> : null}
    {onRetry ? (
      <Btn onClick={onRetry} className={styles.stateBtn}>
        Tekrar Dene
      </Btn>
    ) : null}
  </div>
);

/**
 * Archive of all issues (PDFs on Google Drive).
 * view: "grid" (shed FEATURED cards) | "list" (shed INDEX rows)
 */
const MagazineList = ({ view = "grid", onViewChange = () => {}, initialMagazines = null }) => {
  const prerendered = Array.isArray(initialMagazines) && initialMagazines.length > 0;
  const [magazines, setMagazines] = useState(prerendered ? initialMagazines : []);
  const [loading, setLoading] = useState(!prerendered);
  const [err, setErr] = useState("");
  // image error fallback map {index: true}
  const [broken, setBroken] = useState({});
  const [toggleVisible, setToggleVisible] = useState(false);
  const section = useRef(null);
  const { lenis } = useSite();
  const reduce = useReducedMotion();

  const loadMagazines = useCallback(async () => {
    try {
      setErr("");
      setLoading(true);
      const response = await axios.get("/api/magazines");
      // filter out items named "Arşiv Kapak"
      const data = (Array.isArray(response.data) ? response.data : []).filter(
        (m) => (m?.name || "").trim().toLocaleLowerCase("tr-TR") !== "arşiv kapak"
      );
      setBroken({});
      setMagazines(data);
    } catch (e) {
      setErr(e?.message || "Fetch error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // statically rendered with the issues (refreshed hourly); fetch only if that failed
    if (!prerendered) loadMagazines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadMagazines]);

  const markBroken = useCallback((i) => setBroken((b) => (b[i] ? b : { ...b, [i]: true })), []);

  // floating toggle only while the archive is on screen (hides before the footer)
  useEffect(() => {
    const check = () => {
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setToggleVisible(r.top < vh * 0.95 && r.bottom > vh * 0.72);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [loading, view]);

  const changeView = (v) => {
    if (v === view) return;
    const el = section.current;
    if (el && el.getBoundingClientRect().top < 0) {
      scrollToY(lenis.current, el, { offset: -90 });
    }
    onViewChange(v);
  };

  const showGrid = view === "grid";

  let content;
  if (loading) {
    content = showGrid ? (
      <div className={`md-grid ${styles.grid}`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    ) : (
      <div className="md-gutters">
        <ArchiveIndexSkeleton />
      </div>
    );
  } else if (err) {
    content = (
      <div className="md-grid">
        <StateBlock
          title="Arşiv şu an yüklenemedi."
          copy="Sayılara ulaşırken bir sorun oluştu. Bağlantını kontrol edip tekrar dener misin?"
          onRetry={loadMagazines}
        />
      </div>
    );
  } else if (!magazines.length) {
    content = (
      <div className="md-grid">
        <StateBlock title="Arşivde henüz sayı yok." copy="Yeni sayılar eklendiğinde burada göreceksin." />
      </div>
    );
  } else if (showGrid) {
    content = (
      <div className={`md-grid ${styles.grid}`}>
        {magazines.map((m, i) => {
          const issue = parseIssue(m.name);
          return (
            <Reveal
              key={m.url || i}
              className={styles.cell}
              threshold={0.1}
              onErrorCapture={() => markBroken(i)}
            >
              <div className={styles.rise} style={{ transitionDelay: `${(i % 3) * 0.1}s` }}>
                <ListItem
                  href={m.url}
                  external
                  image={broken[i] ? FALLBACK_THUMB : thumbSrc(m.thumbnail, 828)}
                  imageAlt={`${issue.full} kapağı`}
                  tags={issue.year ? ["PDF", issue.year] : ["PDF"]}
                  title={issue.title}
                  excerpt={issue.excerpt || undefined}
                  cursor="İNDİR"
                  aspect="3 / 4"
                />
              </div>
            </Reveal>
          );
        })}
      </div>
    );
  } else {
    content = (
      <div className="md-gutters">
        <ArchiveIndex magazines={magazines} broken={broken} onBroken={markBroken} />
      </div>
    );
  }

  const motionKey = `${view}-${loading ? "l" : err ? "e" : "d"}`;
  const variants = showGrid
    ? {
        initial: { opacity: 0, y: reduce ? 0 : 40 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.9, ease: OUT_EASE } },
        exit: { opacity: 0, y: reduce ? 0 : 30, transition: { duration: 0.35, ease: [1, 0, 0.65, 0.61] } },
      }
    : {
        initial: { x: reduce ? 0 : "-100vw", opacity: reduce ? 0 : 1 },
        animate: { x: 0, opacity: 1, transition: { duration: 0.8, ease: PAGE_EASE } },
        exit: { x: reduce ? 0 : "-100vw", opacity: reduce ? 0 : 1, transition: { duration: 0.6, ease: PAGE_EASE } },
      };

  return (
    <section ref={section} className={styles.section} aria-busy={loading} aria-label="Tüm sayılar">
      <span className={styles.srOnly} role="status" aria-live="polite">
        {loading ? "Yükleniyor…" : err ? "" : `${magazines.length} sayı listelendi.`}
      </span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={motionKey} variants={variants} initial="initial" animate="animate" exit="exit">
          {content}
        </motion.div>
      </AnimatePresence>

      <ViewToggle value={view} onChange={changeView} visible={toggleVisible} />
      <ScrollTopButton allowed={toggleVisible} />
    </section>
  );
};

export default MagazineList;
