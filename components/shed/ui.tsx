"use client";

import React from "react";
import Link from "next/link";

type Common = { className?: string; style?: React.CSSProperties };

/* ---------- TitlePill ---------- */
export function TitlePill({
  children,
  size = "s",
  fill,
  className = "",
  style,
}: Common & {
  children: React.ReactNode;
  size?: "s" | "m" | "l";
  fill?: "dark" | "light" | "blue";
}) {
  const sizeCls = size === "s" ? "t-pill-s" : size === "m" ? "pill--m t-pill-m" : "pill--l t-pill-l";
  return (
    <span className={`pill ${sizeCls} ${fill ? `pill--${fill}` : ""} ${className}`} style={style}>
      <span className="pill__label">{children}</span>
    </span>
  );
}

/* ---------- Btn ---------- */
type BtnProps = Common & {
  children: React.ReactNode;
  href?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  theme?: "dark" | "white" | "blue";
  filled?: boolean;
  small?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
  /** toggle state for filter/sort pills (aria-pressed) */
  pressed?: boolean;
};

export function Btn({
  children,
  href,
  external,
  onClick,
  theme = "dark",
  filled,
  small,
  type = "button",
  disabled,
  className = "",
  style,
  ariaLabel,
  pressed,
}: BtnProps) {
  const cls = `btn t-btn ${theme === "white" ? "btn--white" : theme === "blue" ? "btn--blue" : ""} ${
    filled ? "btn--filled" : ""
  } ${small ? "btn--small" : ""} ${className}`;
  const inner = <span className="btn__label">{children}</span>;
  if (href) {
    if (external || href.startsWith("http") || href.startsWith("mailto:")) {
      return (
        <a
          href={href}
          className={cls}
          style={style}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          onClick={onClick}
          aria-label={ariaLabel}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} style={style} onClick={onClick} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      type={type}
      className={cls}
      style={style}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={pressed}
    >
      {inner}
    </button>
  );
}

/* ---------- CloneLink (label slides up, copy follows) ---------- */
export function CloneLink({
  children,
  href,
  className = "",
  style,
  onClick,
}: Common & { children: string; href: string; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const ext = href.startsWith("http") || href.startsWith("mailto:");
  const inner = <span className="clone__label">{children}</span>;
  if (ext) {
    return (
      <a
        href={href}
        className={`clone ${className}`}
        data-label={children}
        style={style}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel="noopener noreferrer"
        onClick={onClick}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={`clone ${className}`} data-label={children} style={style} onClick={onClick}>
      {inner}
    </Link>
  );
}

/* ---------- ULink: underlined uppercase link with split-word hover ---------- */
export function ULink({
  children,
  href,
  className = "",
  style,
  onClick,
}: Common & { children: string; href?: string; onClick?: (e: React.MouseEvent<HTMLElement>) => void }) {
  const words = children.split(/\s+/);
  const row = (variant: "main" | "clone") => (
    <span className={`ulink__row ulink__row--${variant}`} aria-hidden={variant === "clone"}>
      {words.map((w, i) => (
        <span className="ulink__w" key={i}>
          {w}
        </span>
      ))}
    </span>
  );
  const inner = (
    <span className="ulink__words">
      {row("main")}
      {row("clone")}
    </span>
  );
  const cls = `ulink t-btn ${className}`;
  if (!href) {
    return (
      <button type="button" className={cls} style={style} onClick={onClick}>
        {inner}
      </button>
    );
  }
  if (href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} style={style} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} style={style} onClick={onClick}>
      {inner}
    </Link>
  );
}

/* ---------- icons ---------- */
export function PlusIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 19 19" fill="none" aria-hidden>
      <path d="M9.5 0v19M0 9.5h19" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function ArrowIcon({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 155 157" fill="none" aria-hidden>
      <path d="M0 78.5h146M75 6l72.5 72.5L75 151" stroke="currentColor" strokeWidth="19" />
    </svg>
  );
}

export function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
