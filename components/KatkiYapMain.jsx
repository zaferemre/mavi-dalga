"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import BaseHero from "./shed/BaseHero";
import Reveal from "./shed/Reveal";
import SplitText from "./shed/SplitText";
import { Btn, TitlePill, ULink } from "./shed/ui";
import { CONTACT_EMAIL, upTR } from "./shed/nav";
import s from "./katkiyap/KatkiYap.module.css";

const COPY = {
  tr: {
    title: "KATKI\nYAP",
    subtitle: "Yazılarınızın dergide veya sitede yer almasını istiyorsanız Mavi Dalga’ya katkı yapın.",
    introPill: "Katkı yap",
    intro:
      "Öncelikle ürettiklerini bizimle paylaşmak istediğin için çok mutluyuz. Bilimsel yazılardan karikatürlere, edebiyattan röportajlara kadar herkesin katkı verebileceği bir platformuz.",
    howPill: "Nasıl katkı gönderebilirim?",
    how: (link) => (
      <>
        Katkı değerlendirmeleri {link("Yayın İlkelerimize")} uygun olarak yapılır. Gönderimle birlikte bu ilkeleri
        okuduğunu ve kabul ettiğini varsayarız.
      </>
    ),
    guidelines: "Yayın İlkelerimiz",
    emailPill: "E-posta",
    send: "E-posta gönder",
    copy: "E-postayı kopyala",
    copied: "Kopyalandı",
    copyFail: "Kopyalanamadı, adresi elle seçebilirsin.",
    rulesPill: "Gönderim kuralları",
    rulesTitle: "Göndermeden önce",
    rules: [
      "Tüm katkılar ve iletiler info@mavidalga.org adresine gönderilmelidir.",
      "Sitemize gönderilen katkılar sosyal medya hesaplarımızda tanıtılabilir. Yıllık sayılar için tanıtım editör inisiyatifindedir.",
      "Kaynakça gereken yazılar, APA formatında bir kaynakça ile gönderilmelidir.",
      "E‑postada isim, soyisim, fakülte ve tahmini mezuniyet tarihi yer almalıdır. Anonim/pseudonym talebi için bize yazabilirsiniz.",
      "Katkılar Word veya Google Docs formatında olmalıdır. E‑posta gövdesine yapıştırılan metinler kabul edilmez.",
      "Uzunluk, bir blog/dergi yazısı ölçüsünü aşmamalıdır.",
      "Yazım ve noktalama kurallarına uygunluk gönderenden sorumludur.",
      "Sorular ve geri bildirimler için info@mavidalga.org adresine yazabilirsiniz.",
    ],
  },
  en: {
    title: "CONTRIBUTE",
    subtitle: "If you want your writing to be featured in the magazine or on our site, contribute to Mavi Dalga.",
    introPill: "Contribute",
    intro:
      "We’re thrilled you’d like to share your work. From scientific writing to cartoons, from literature to interviews, we are a platform everyone can contribute to.",
    howPill: "How can I send contributions?",
    how: (link) => (
      <>
        Submissions are evaluated in line with our {link("Publishing Guidelines")}. By submitting, you confirm you’ve
        read and accepted them.
      </>
    ),
    guidelines: "Publishing Guidelines",
    emailPill: "Email",
    send: "Send email",
    copy: "Copy email",
    copied: "Copied",
    copyFail: "Couldn’t copy, please select the address manually.",
    rulesPill: "Submission rules",
    rulesTitle: "Before you send",
    rules: [
      "Send all contributions and messages to info@mavidalga.org.",
      "Website submissions may be promoted on social media. Yearly issue promotions are at the editorial team’s discretion.",
      "Works requiring references must include an APA‑formatted bibliography.",
      "Include your name, surname, faculty, and expected graduation year. For anonymity/pseudonyms, email us.",
      "Submit in Word or Google Docs format. Pasted email body text won’t be accepted.",
      "Keep the length suitable for a blog/magazine article.",
      "Check spelling and punctuation before submitting.",
      "For questions/feedback, email info@mavidalga.org.",
    ],
  },
};

const KatkiYap = () => {
  const [lang, setLang] = useState("tr"); // "tr" | "en"
  const [copyState, setCopyState] = useState("idle"); // idle | copied | failed
  const t = COPY[lang];
  const email = CONTACT_EMAIL;
  const up = (str) => (lang === "tr" ? upTR(str) : str.toUpperCase());

  useEffect(() => {
    if (copyState === "idle") return;
    const id = setTimeout(() => setCopyState("idle"), copyState === "copied" ? 1200 : 3000);
    return () => clearTimeout(id);
  }, [copyState]);

  const onCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  const guideLink = (label) => (
    <Link href="/yayin-ilkelerimiz" className={s.inlineLink}>
      {label}
    </Link>
  );

  return (
    <div lang={lang}>
      {/* TR / EN toggle (kept outside the keyed hero so focus survives the switch) */}
      <div className={`${s.langBar} md-gutters`} role="group" aria-label="Dil / Language">
        <Btn small filled={lang === "tr"} onClick={() => setLang("tr")} ariaLabel="Türkçe">
          {upTR("Türkçe")}
        </Btn>
        <Btn small filled={lang === "en"} onClick={() => setLang("en")} ariaLabel="English">
          ENGLISH
        </Btn>
      </div>

      {/* keyed on language: remounting re-runs every reveal animation */}
      <React.Fragment key={lang}>
        <BaseHero
          className={s.hero}
          title={t.title}
          titleClass={`t-h3 ${lang === "en" ? s.heroEn : ""}`}
          subtitle={t.subtitle}
        />

        {/* giant statement */}
        <Reveal as="section" className={`${s.intro} md-gutters`}>
          <div className="anim-line">
            <TitlePill>{t.introPill}</TitlePill>
          </div>
          <SplitText as="p" className={`${s.introCopy} t-p2`} text={t.intro} />
        </Reveal>

        {/* how to contribute + email, two columns split by a drawn rule */}
        <section className={`${s.how} md-grid`}>
          <Reveal className={`${s.col} ${s.colA}`}>
            <div className="anim-line">
              <TitlePill fill="dark">{t.howPill}</TitlePill>
            </div>
            <p className={`${s.colCopy} t-p1-alt anim-line`} style={{ transitionDelay: ".15s" }}>
              {t.how(guideLink)}
            </p>
            <div className="anim-line" style={{ transitionDelay: ".3s" }}>
              <ULink href="/yayin-ilkelerimiz">{up(t.guidelines)}</ULink>
            </div>
          </Reveal>
          <Reveal className={`${s.col} ${s.colB} v-rule`}>
            <div className="anim-line">
              <TitlePill fill="dark">{t.emailPill}</TitlePill>
            </div>
            <p className={`${s.email} t-p3 anim-line`} style={{ transitionDelay: ".15s" }}>
              {email}
            </p>
            <div className={`${s.btnRow} anim-line`} style={{ transitionDelay: ".3s" }}>
              <Btn href={`mailto:${email}`} filled>
                {up(t.send)}
              </Btn>
              <Btn onClick={onCopyEmail}>{up(copyState === "copied" ? t.copied : t.copy)}</Btn>
            </div>
            <p className={`${s.status} t-p4`} role="status" aria-live="polite">
              {copyState === "failed" ? t.copyFail : ""}
            </p>
          </Reveal>
        </section>

        {/* the 8 rules as a numbered, hairline-separated list */}
        <section className={s.rules}>
          <Reveal className={`${s.rulesHead} md-gutters`}>
            <div className="anim-line">
              <TitlePill>{t.rulesPill}</TitlePill>
            </div>
            <h2 className={`${s.rulesTitle} t-h5 anim-line`} style={{ transitionDelay: ".1s" }}>
              {up(t.rulesTitle)}
            </h2>
          </Reveal>
          <ol className={s.list}>
            {t.rules.map((rule, i) => (
              <Reveal as="li" key={i} className={`${s.row} md-grid`} threshold={0.3}>
                <span className={`${s.num} anim-line`}>
                  <TitlePill size="m">{String(i + 1).padStart(2, "0")}</TitlePill>
                </span>
                <p className={`${s.text} t-p3 anim-line`} style={{ transitionDelay: ".12s" }}>
                  {rule}
                </p>
              </Reveal>
            ))}
          </ol>
          <Reveal className={s.lastRule} aria-hidden />
        </section>
      </React.Fragment>
    </div>
  );
};

export default KatkiYap;
