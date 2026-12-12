"use client";

import React from "react";
import Seo, { SeoProps } from "./Seo";
import Header, { HeaderProps } from "./Header";
import StickyBar from "./StickyBar";
import Footer, { FooterLinkConfig } from "./Footer";

export type PageTheme = "default" | "blue" | "dark" | "royal";

export default function Layout({
  title,
  seo,
  header,
  stickyTitle,
  footerLink,
  theme = "default",
  hideHeader = false,
  className = "",
  children,
}: {
  title?: string;
  /** description, share image, JSON-LD … (title comes from `title`) */
  seo?: Omit<SeoProps, "title">;
  header?: HeaderProps;
  stickyTitle?: string;
  /** big link at the bottom of the footer; null hides it */
  footerLink?: FooterLinkConfig | null;
  theme?: PageTheme;
  hideHeader?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const themeStyle: React.CSSProperties =
    theme === "blue"
      ? { color: "var(--blue-bright)", background: "#fff" }
      : theme === "dark"
        ? { color: "var(--gray)", background: "var(--dark)" }
        : theme === "royal"
          ? { color: "#fff", background: "var(--blue)" }
        : { color: "var(--ink)", background: "#fff" };

  return (
    <div className={`page page--${theme} ${className}`} style={{ minHeight: "100lvh", ...themeStyle }}>
      <Seo title={title} {...seo} />
      {hideHeader ? null : <Header {...header} />}
      <StickyBar title={stickyTitle ?? header?.pill} />
      <main>{children}</main>
      <Footer link={footerLink} />
    </div>
  );
}
