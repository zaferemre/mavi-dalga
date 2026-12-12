"use client";

import React from "react";
import Link from "next/link";
import Reveal from "./Reveal";
import SplitText from "./SplitText";
import { useInView } from "./useInView";
import { ArrowIcon, CloneLink } from "./ui";
import { CONTACT_EMAIL, NAV_LINKS, SOCIALS, upTR } from "./nav";

export type FooterLinkConfig = {
  label: string;
  href: string;
  image?: string;
};

const DEFAULT_LINK: FooterLinkConfig = {
  label: "Bize Yazın",
  href: "/iletisim",
  image: "/seashoreMain.jpg",
};

function FooterBigLink({ link }: { link: FooterLinkConfig }) {
  const [ref, visible] = useInView<HTMLAnchorElement>({ threshold: 0.3 });
  const words = upTR(link.label).split(" ");
  return (
    <Link
      ref={ref}
      href={link.href}
      className={`footer-link ${visible ? "is-visible" : ""}`}
      data-cursor="GİT"
      data-cursor-small
    >
      <div className="footer-link__wrapper t-h2">
        <SplitText
          text={words.join(" ")}
          mode="chars"
          stagger={0.025}
          visible={visible}
          className="footer-link__label"
          as="span"
        />
        {link.image ? (
          <div className="footer-link__inner anim-fade" style={{ transitionDelay: ".3s" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={link.image} alt="" loading="lazy" />
          </div>
        ) : null}
        <ArrowIcon className="footer-link__svg anim-fade" style={{ transitionDelay: ".45s" } as any} />
      </div>
    </Link>
  );
}

export default function Footer({ link }: { link?: FooterLinkConfig | null }) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer" style={{ paddingTop: "clamp(80px, 12vw, 240px)" }}>
      <Reveal className="md-grid t-footer" style={{ alignItems: "flex-end" }}>
        <ul className="site-footer__list site-footer__col site-footer__col--1 anim-line">
          {SOCIALS.map((s) => (
            <li key={s.href}>
              <span lang="en">
                <CloneLink href={s.href}>{s.label.toUpperCase()}</CloneLink>
              </span>
            </li>
          ))}
        </ul>
        <ul
          className="site-footer__list site-footer__col site-footer__col--2 anim-line"
          style={{ transitionDelay: ".08s" }}
        >
          <li>
            <CloneLink href="/">ANA SAYFA</CloneLink>
          </li>
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <CloneLink href={l.href}>{upTR(l.label)}</CloneLink>
            </li>
          ))}
        </ul>
        <ul
          className="site-footer__list site-footer__col site-footer__col--3 anim-line"
          style={{ transitionDelay: ".16s" }}
        >
          <li>
            <CloneLink href="/yayin-ilkelerimiz">YAYIN İLKELERİMİZ</CloneLink>
          </li>
          <li>
            <span lang="en">
              <CloneLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL.toUpperCase()}</CloneLink>
            </span>
          </li>
        </ul>
        <ul
          className="site-footer__list site-footer__col site-footer__col--4 anim-line"
          style={{ transitionDelay: ".24s" }}
        >
          <li>© {year} MAVİ DALGA DERGİ</li>
          <li>MARMARA ÜNİVERSİTESİ TIP FAKÜLTESİ</li>
        </ul>
      </Reveal>
      {link === null ? null : (
        <div className="md-grid">
          <FooterBigLink link={link ?? DEFAULT_LINK} />
        </div>
      )}
    </footer>
  );
}
