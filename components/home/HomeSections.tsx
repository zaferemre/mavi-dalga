"use client";

import { PiArrowUpRightBold } from "react-icons/pi";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Reveal from "../shed/Reveal";
import SplitText from "../shed/SplitText";
import ListItem from "../shed/ListItem";
import { TitlePill, ULink } from "../shed/ui";
import { upTR } from "../shed/nav";
import { detectLang, upTitle } from "../shed/format";

/* =====================================================================
   Intro: pill + giant paragraph with alternating word reveal
   ===================================================================== */
export function HomeIntro() {
  return (
    <Reveal as="section" className="home-intro md-gutters">
      <div className="anim-line">
        <TitlePill>Biz kimiz</TitlePill>
      </div>
      <SplitText
        as="p"
        className="home-intro__copy t-p1"
        text="1989'dan beri Marmara Üniversitesi Tıp Fakültesi öğrencilerinin kâr amacı gütmeden çıkardığı bağımsız bir dergiyiz. Haydarpaşa'dan taşınırken kaybolan ipin ucunu 2020'de yeniden yakaladık; şimdi kültür, sanat ve bilim üzerine yazıyor, çiziyor ve tıp öğrencilerine üretebilecekleri bir alan açıyoruz."
      />
    </Reveal>
  );
}

/* =====================================================================
   Reel: big 16:9 image + right column CTA (archive feature)
   ===================================================================== */
export function HomeReel() {
  const wrap = useRef<HTMLAnchorElement>(null);

  // grows from the bottom-left corner as it scrolls in (desktop)
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (window.innerWidth < 1024 || reduce) {
          el.style.transform = "";
          return;
        }
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1);
        const s = 0.72 + 0.28 * (1 - Math.pow(1 - p, 3));
        el.style.transform = `scale(${s})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="home-reel md-grid">
      <Link ref={wrap} href="/arsiv" className="home-reel__wrapper" data-cursor="ARŞİV">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/arsivImg.jpg" alt="Mavi Dalga dergisinin eski sayıları" loading="lazy" />
        <span className="home-reel__btn" aria-hidden>
          <svg viewBox="0 0 155 157" fill="none">
            <path d="M0 78.5h146M75 6l72.5 72.5L75 151" stroke="currentColor" strokeWidth="16" />
          </svg>
        </span>
      </Link>
      <Reveal className="home-reel__cta v-rule">
        <div className="anim-line">
          <TitlePill>MD Arşiv</TitlePill>
        </div>
        <p className="home-reel__copy t-p4 anim-line" style={{ transitionDelay: ".2s" }}>
          Marmara Tıp Fakültesi&apos;nin geçmiş yıllarına dair bir yolculuğa çıkmaya hazır mısın? Mavi Dalga&apos;nın tüm
          sayılarını bir araya getirdik. 2020 Kasım sayısından çok daha önceye gitmek istersen, seni MD Arşiv&apos;e
          bekliyoruz!
        </p>
        <div className="anim-line" style={{ transitionDelay: ".4s" }}>
          <ULink href="/arsiv">Arşive Git</ULink>
        </div>
      </Reveal>
    </section>
  );
}

/* =====================================================================
   Services-style blue block: big list of sections with hover images
   ===================================================================== */
const SECTIONS = [
  { label: "MDBlog", href: "/mdblog", img: "/denizAna.jpg" },
  { label: "Arşiv", href: "/arsiv", img: "/arsivImg.jpg" },
  { label: "Katkı Yap", href: "/katkiyap", img: "/orangeLady.jpg" },
  { label: "Destek Ol", href: "/destekol", img: "/dalgaMain.jpg" },
];

export function HomeServices() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <Reveal as="section" className="home-services" threshold={0.1}>
      <div className="md-gutters">
        <div className="home-services__wrapper">
          <div className="anim-line">
            <TitlePill fill="light" style={{ color: "var(--blue)" }}>
              Neler yapıyoruz <PiArrowUpRightBold aria-hidden />
            </TitlePill>
          </div>
          <p className="home-services__copy t-p2-alt anim-line" style={{ transitionDelay: ".15s" }}>
            Dergiyi basıyor, blogu yazıyor, arşivi yaşatıyoruz. Bilimsel yazılardan karikatürlere, edebiyattan
            röportajlara kadar herkesin katkı verebileceği bir platform.
          </p>
          <div className="anim-line" style={{ transitionDelay: ".3s" }}>
            <ULink href="/hakkimizda">Hakkımızda</ULink>
          </div>
        </div>
        <div className="home-services__list-wrapper">
          <div className="home-services__list" onMouseLeave={() => setActive(null)}>
            {SECTIONS.map((s, i) => (
              <Link
                key={s.href}
                href={s.href}
                className={`home-service-item t-h4 ${active === i ? "home-service-item--active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span className="home-service-item__label">
                  <span className="home-service-item__inner" style={{ transitionDelay: `${0.08 * (i + 1)}s` }}>
                    {upTR(s.label)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <div className="home-services__figs-wrapper" aria-hidden>
            {SECTIONS.map((s, i) => (
              <div key={s.href} className={`home-services__fig ${active === i ? "home-services__fig--visible" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.img} alt="" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =====================================================================
   Clients-style list: team names in two columns
   ===================================================================== */
export type TeamMember = { _id: string; name: string; role?: string };

export function HomeTeam({ team }: { team: TeamMember[] }) {
  if (!team?.length) return null;
  const half = Math.ceil(team.length / 2);
  const cols = [team.slice(0, half), team.slice(half)];
  return (
    <Reveal as="section" className="home-clients" threshold={0.1}>
      <div className="md-gutters anim-line">
        <TitlePill>Ekibimiz</TitlePill>
      </div>
      <div className="md-grid">
        {cols.map((col, c) => (
          <Reveal
            as="ul"
            key={c}
            className={`home-clients__list home-clients__list--${c === 0 ? "left" : "right"} ${
              c === 1 ? "v-rule" : ""
            }`}
            threshold={0.05}
          >
            {col.map((m, i) => (
              <li
                key={m._id}
                className="anim-line t-h5"
                style={{ transitionDelay: `${0.36 + (c * half + i) * 0.06}s`, fontSize: undefined }}
              >
                <Link href="/hakkimizda" className="home-client" style={{ fontSize: "inherit" }}>
                  <span style={{ fontSize: "clamp(28px, 2.8vw, 64px)", lineHeight: 1.02 }}>{m.name}</span>
                  {m.role ? (
                    <span className="home-client__mask">
                      <span className="home-client__hover t-pill-l" style={{ fontFamily: "var(--font-sans)" }}>
                        {m.role}
                      </span>
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </Reveal>
        ))}
      </div>
    </Reveal>
  );
}

/* =====================================================================
   Latest posts (featured news)
   ===================================================================== */
export type HomePost = {
  _id: string;
  title?: string;
  slug?: { current?: string };
  description?: string;
  image?: string | null;
  categories?: string[] | null;
  language?: string | null;
};

export function HomeNews({ posts }: { posts: HomePost[] }) {
  if (!posts?.length) return null;
  return (
    <Reveal as="section" className="home-news" threshold={0.05}>
      <div className="home-news__header md-gutters anim-line">
        <TitlePill>Son yazılar</TitlePill>
        <ULink href="/mdblog">MDBlog</ULink>
      </div>
      <div className="home-news__grid md-grid">
        {posts.slice(0, 2).map((p, i) => (
          <ListItem
            key={p._id}
            className="home-news__item anim-line"
            style={{ transitionDelay: `${0.15 + i * 0.12}s` }}
            href={p.slug?.current ? `/mdblog/${p.slug.current}` : "/mdblog"}
            image={p.image || "/logoBig.webp"}
            tags={(p.categories || []).filter(Boolean).slice(0, 2).map((c) => upTR(c))}
            title={upTitle(p.title || "Başlıksız", p.language)}
            lang={detectLang(p.title, p.language)}
            excerpt={p.description}
            sizes={i === 0 ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 44vw, 100vw"}
          />
        ))}
      </div>
    </Reveal>
  );
}
