import React, { useCallback } from "react";
import Layout from "../../components/shed/Layout";
import BaseHero from "../../components/shed/BaseHero";
import Reveal from "../../components/shed/Reveal";
import { Btn, CloneLink, TitlePill } from "../../components/shed/ui";
import { CONTACT_EMAIL } from "../../components/shed/nav";
import { scrollToY, useSite } from "../../components/shed/SiteContext";
import IletisimForm from "../../components/iletisim/IletisimForm";
import s from "../../components/iletisim/Iletisim.module.css";

const MAPS_URL = "https://maps.app.goo.gl/sSjfgoqKuEPLpFuo6";

const ADDRESS = [
  "Mavi Dalga",
  "Fındıklı, Marmara Üniversitesi",
  "Tıp Fakültesi, Başıbüyük Yolu",
  "No: 9 D:2, 34854",
  "Maltepe/İstanbul",
];

const SOCIAL = [
  { label: "Instagram", handle: "@mavidalgadergi", href: "https://instagram.com/mavidalgadergi" },
  { label: "Twitter", handle: "@mavidalgadergi", href: "https://twitter.com/mavidalgadergi" },
  { label: "LinkedIn", handle: "@mavidalgadergi", href: "https://www.linkedin.com/company/mavidalga" },
];

const FORM_ID = "iletisim-formu";

export default function Iletisim() {
  const { lenis } = useSite();
  const toForm = useCallback(() => {
    const el = document.getElementById(FORM_ID);
    if (el) scrollToY(lenis.current, el, { offset: -40 });
  }, [lenis]);

  return (
    <Layout
      title="İletişim"
      theme="blue"
      seo={{
        description:
          "Mavi Dalga'ya ulaşın: info@mavidalga.org, Instagram ve X'te @mavidalgadergi. Marmara Üniversitesi Tıp Fakültesi, Başıbüyük, Maltepe/İstanbul.",
      }}
      header={{ pill: "BİZE YAZIN" }}
      footerLink={{ label: "Destek Ol", href: "/destekol", image: "/dalgaMain.jpg" }}
    >
      <BaseHero
        title="İletişim"
        subtitle="Bir fikrin, sorun ya da yazın mı var? Bize yaz, en kısa sürede dönelim."
      />

      <section className={`${s.cols} md-gutters`}>
        {/* left: address + socials */}
        <Reveal className={`${s.col} v-rule`} threshold={0.1}>
          <div className="anim-line">
            <TitlePill fill="blue">Adres</TitlePill>
          </div>
          <div className={s.blocks}>
            <div className={`${s.block} anim-line`} style={{ transitionDelay: ".1s" }}>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={`${s.address} t-p3`}>
                {ADDRESS.map((l) => (
                  <span key={l} style={{ display: "block" }}>
                    {l}
                  </span>
                ))}
              </a>
              <div className={s.btnRow}>
                <Btn href={MAPS_URL} theme="blue">
                  Haritada aç
                </Btn>
              </div>
            </div>
          </div>

          <div className={`${s.subPill} anim-line`} style={{ transitionDelay: ".2s" }}>
            <TitlePill fill="blue">Sosyal medya</TitlePill>
          </div>
          <div className={s.blocks}>
            {SOCIAL.map((x, i) => (
              <div
                key={x.label}
                className={`${s.block} t-p3 anim-line`}
                style={{ transitionDelay: `${0.25 + i * 0.07}s` }}
              >
                <span>{x.label}</span>
                <CloneLink href={x.href}>{x.handle}</CloneLink>
              </div>
            ))}
          </div>
        </Reveal>

        {/* right: how to reach us */}
        <Reveal className={`${s.colEnd} v-rule`} threshold={0.1}>
          <div className="anim-line">
            <TitlePill fill="blue">Bize ulaşın</TitlePill>
          </div>
          <div className={s.blocks}>
            <div className={`${s.block} t-p3 anim-line`} style={{ transitionDelay: ".1s" }}>
              <span>Tüm sorularınız için:</span>
              <CloneLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</CloneLink>
            </div>
            <div className={`${s.block} t-p3 anim-line`} style={{ transitionDelay: ".17s" }}>
              <span>Bize yazın:</span>
              <div className={s.btnRow}>
                <Btn theme="blue" onClick={toForm}>
                  Formu doldur
                </Btn>
              </div>
            </div>
            <div className={`${s.block} t-p3 anim-line`} style={{ transitionDelay: ".24s" }}>
              <span>Yazınızı göndermek için:</span>
              <div className={s.btnRow}>
                <Btn theme="blue" href="/katkiyap">
                  Katkı yap
                </Btn>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <IletisimForm id={FORM_ID} />

      <Reveal as="figure" className={`${s.figure} md-gutters`} threshold={0.05}>
        <div className={`${s.figInner} anim-fade`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/nicolas-fouche-001.jpg" alt="Nicolas Fouché tablosu" loading="lazy" />
        </div>
      </Reveal>
    </Layout>
  );
}
