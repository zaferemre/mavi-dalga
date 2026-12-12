"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Logo from "./Logo";
import MenuToggle from "./MenuToggle";
import { useSite } from "./SiteContext";
import { NAV_LINKS, SOCIALS, upTR } from "./nav";
import { TitlePill } from "./ui";

export default function NavOverlay() {
  const { navOpen, setNavOpen } = useSite();
  const router = useRouter();
  const current = router.asPath.split(/[?#]/)[0];

  const navRef = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // focus management: move focus into the menu, keep Tab inside it,
  // and give focus back to whatever opened it when it closes
  useEffect(() => {
    const nav = navRef.current;
    if (!navOpen || !nav) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(nav.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
    const t = window.setTimeout(() => {
      const close = nav.querySelector<HTMLElement>(".menu-toggle");
      (close || focusables()[0])?.focus({ preventScroll: true });
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNavOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !nav.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !nav.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      const back = returnFocus.current;
      // only restore if focus is still inside the (now closing) menu
      if (back && document.contains(back) && nav.contains(document.activeElement)) {
        back.focus({ preventScroll: true });
      }
    };
  }, [navOpen, setNavOpen]);

  const onLink = (href: string) => (e: React.MouseEvent) => {
    if (href === current) {
      e.preventDefault();
      setNavOpen(false);
    }
    // otherwise the page transition slides the new page over the open nav
  };

  return (
    <nav
      ref={navRef}
      id="site-nav"
      className={`nav ${navOpen ? "nav--open" : ""}`}
      aria-hidden={!navOpen}
      aria-label="Ana menü"
      {...(!navOpen ? { inert: true as any } : {})}
    >
      <div className="site-header__logo">
        <Logo />
      </div>
      <div className="nav__title">
        <TitlePill size="m">Nereye gidiyorsun?</TitlePill>
      </div>
      <div className="site-header__toggle">
        <MenuToggle close />
      </div>

      <div style={{ display: "flex", flexDirection: "column", width: "100%", marginTop: "auto" }}>
        <ul className="nav__list">
          {NAV_LINKS.map((l, i) => {
            const active = current === l.href || current.startsWith(l.href + "/");
            return (
              <li className="nav-item t-nav" key={l.href}>
                {i > 0 ? <span className="nav-item__border nav-item__border--top" /> : null}
                <Link
                  href={l.href}
                  className={`nav-item__link ${active ? "nav-item__link--active" : ""}`}
                  onClick={onLink(l.href)}
                  tabIndex={navOpen ? 0 : -1}
                  style={{ transitionDelay: undefined }}
                >
                  <span
                    className="nav-item__label"
                    style={{ transitionDelay: navOpen ? `${0.28 + i * 0.08}s` : "0s" }}
                  >
                    {upTR(l.label)}
                  </span>
                </Link>
                {l.children?.length ? (
                  <div className="nav-item__children">
                    {l.children.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className="nav-item__child pill pill--l t-pill-l"
                        onClick={onLink(c.href)}
                        tabIndex={navOpen ? 0 : -1}
                      >
                        <span className="pill__label">{c.label}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
        <div className="nav__socials t-footer" style={{ marginTop: 16 }}>
          {SOCIALS.map((s) => (
            <a key={s.href} href={s.href} lang="en" target="_blank" rel="noopener noreferrer" tabIndex={navOpen ? 0 : -1}>
              {s.label}
            </a>
          ))}
        </div>
        <div style={{ height: "var(--gutter)" }} />
      </div>
    </nav>
  );
}
