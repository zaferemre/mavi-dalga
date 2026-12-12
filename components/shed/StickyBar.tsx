"use client";

import React, { useEffect, useState } from "react";
import Logo from "./Logo";
import MenuToggle from "./MenuToggle";
import { useSite } from "./SiteContext";

/** Black rounded bar that drops in when the user scrolls back up. */
export default function StickyBar({ title, threshold = 600 }: { title?: string; threshold?: number }) {
  const [visible, setVisible] = useState(false);
  const { navOpen } = useSite();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingUp = y < last - 2;
      const goingDown = y > last + 2;
      if (y < threshold) setVisible(false);
      else if (goingUp) setVisible(true);
      else if (goingDown) setVisible(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return (
    <div className={`sticky-bar ${visible && !navOpen ? "sticky-bar--visible" : ""}`} aria-hidden={!visible}>
      <Logo small />
      {title ? <span className="sticky-bar__title t-pill-l">{title}</span> : null}
      <MenuToggle small />
    </div>
  );
}
