"use client";

import React from "react";
import { useSite } from "./SiteContext";
import { PlusIcon } from "./ui";

export default function MenuToggle({
  small = false,
  close = false,
  className = "",
}: {
  small?: boolean;
  close?: boolean;
  className?: string;
}) {
  const { toggleNav, navOpen } = useSite();
  const label = close ? "KAPAT" : "MENÜ";
  return (
    <button
      type="button"
      onClick={toggleNav}
      aria-expanded={navOpen}
      aria-controls="site-nav"
      aria-label={close ? "Menüyü kapat" : "Menüyü aç"}
      className={`menu-toggle ${small ? "menu-toggle--small t-toggle-small" : "t-toggle"} ${
        close ? "menu-toggle--close" : ""
      } ${className}`}
    >
      <PlusIcon className="menu-toggle__svg" />
      <span className="clone" data-label={label}>
        <span className="clone__label">{label}</span>
      </span>
    </button>
  );
}
