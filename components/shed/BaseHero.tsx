"use client";

import React from "react";
import Reveal from "./Reveal";
import SplitText from "./SplitText";
import { upTR } from "./nav";
import { upTitle } from "./format";

export default function BaseHero({
  title,
  subtitle,
  titleClass = "t-h3",
  children,
  className = "",
  lang,
}: {
  /** "tr" | "en": uppercase rules for the title (default Turkish) */
  lang?: string;
  title: string;
  subtitle?: React.ReactNode;
  titleClass?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  // allow manual line breaks with "\n"
  const lines = (lang ? upTitle(title, lang) : upTR(title)).split("\n");
  return (
    <Reveal as="section" className={`base-hero md-gutters ${className}`} threshold={0.05}>
      <h1 className={`base-hero__title ${titleClass}`} lang={lang}>
        {lines.map((l, i) => (
          <SplitText key={i} text={l} mode="chars" stagger={0.02} delay={0.1 + i * 0.1} as="span" />
        ))}
      </h1>
      {subtitle ? (
        <div className="base-hero__subtitle t-p1-alt anim-line" style={{ transitionDelay: ".35s" }}>
          {subtitle}
        </div>
      ) : null}
      {children}
    </Reveal>
  );
}
