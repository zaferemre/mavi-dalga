"use client";

import React from "react";
import Logo from "./Logo";
import MenuToggle from "./MenuToggle";
import { TitlePill } from "./ui";

export type HeaderProps = {
  /** text shown in the pill at top centre (sub pages) */
  pill?: string;
  /** custom centre node (e.g. marquee on home) */
  center?: React.ReactNode;
  /** white text, for dark/photo backgrounds */
  light?: boolean;
  /** draw the 1px rule under the header (home) */
  line?: boolean;
  /** absolutely positioned over a hero */
  overlay?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

export default function Header({ pill, center, light, line, overlay, className = "", style }: HeaderProps) {
  return (
    <header
      className={`site-header ${light ? "site-header--light" : ""} ${line ? "site-header--line" : ""} ${
        overlay ? "site-header--abs" : ""
      } ${className}`}
      style={style}
    >
      <div className="site-header__logo">
        <Logo />
      </div>
      {center ? (
        <div className="site-header__center site-header__center--marquee">{center}</div>
      ) : pill ? (
        <div className="site-header__center">
          <TitlePill size="m">{pill}</TitlePill>
        </div>
      ) : null}
      <div className="site-header__toggle">
        <MenuToggle />
      </div>
    </header>
  );
}
