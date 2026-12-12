import React, { useLayoutEffect, useRef, useState } from "react";
import styles from "./Arsiv.module.css";

const OPTIONS = [
  { id: "grid", label: "Kapaklar" },
  { id: "list", label: "Liste" },
];

/** shed "FEATURED | INDEX" floating pill, bottom centre */
export default function ViewToggle({ value, onChange, visible }) {
  const btns = useRef({});
  const [ind, setInd] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = btns.current[value];
      if (el) setInd({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    // fonts can change widths after first paint
    document.fonts?.ready?.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [value]);

  return (
    <div
      className={`${styles.toggle} ${visible ? styles.toggleOn : ""}`}
      role="group"
      aria-label="Arşiv görünümü"
      aria-hidden={!visible}
    >
      <span
        className={styles.toggleInd}
        style={{ width: ind.w, transform: `translateX(${ind.x}px)` }}
        aria-hidden
      />
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          ref={(el) => {
            btns.current[o.id] = el;
          }}
          className={`${styles.toggleBtn} ${value === o.id ? styles.toggleBtnOn : ""}`}
          aria-pressed={value === o.id}
          tabIndex={visible ? 0 : -1}
          onClick={() => onChange(o.id)}
        >
          {o.label.toLocaleUpperCase("tr-TR")}
        </button>
      ))}
    </div>
  );
}
