import React, { useEffect, useState } from "react";
import { scrollToY, useSite } from "../shed/SiteContext";
import { ArrowIcon } from "../shed/ui";
import styles from "./Arsiv.module.css";

/** round white button (shed .hh__scroll style) that scrolls back to the top */
export default function ScrollTopButton({ threshold = 900, allowed = true }) {
  const [show, setShow] = useState(false);
  const { lenis } = useSite();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  const on = show && allowed;
  return (
    <button
      type="button"
      className={`${styles.top} ${on ? styles.topOn : ""}`}
      onClick={() => scrollToY(lenis.current, 0)}
      aria-label="Sayfanın başına dön"
      aria-hidden={!on}
      tabIndex={on ? 0 : -1}
    >
      <ArrowIcon />
    </button>
  );
}
