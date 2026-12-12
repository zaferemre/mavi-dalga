"use client";

import React, { useCallback, useState } from "react";
import BaseHero from "./shed/BaseHero";
import Reveal from "./shed/Reveal";
import SplitText from "./shed/SplitText";
import { Btn, TitlePill } from "./shed/ui";
import AccountsModal, { Account } from "./destekol/AccountsModal";
import s from "./destekol/DestekOl.module.css";

const ACCOUNTS: Account[] = [
  {
    bank: "Yapı ve Kredi Bankası",
    holder: "Edanur Koçbıyık",
    notes: ["Anonim bağışçıysanız: Bağış tarihi", "Anonim değilseniz: İsim Soyisim – Bağış tarihi"],
  },
  {
    bank: "Ziraat Bankası",
    holder: "Zeynep Duru Kuzu",
    notes: ["Anonim bağışçıysanız: Bağış tarihi", "Anonim değilseniz: İsim Soyisim – Bağış tarihi"],
  },
];

/** The nine donor rights (verbatim), grouped into shed's three service columns. */
const RIGHTS: { label: string; items: string[] }[] = [
  {
    label: "Bilgi alma",
    items: [
      "Bağış yaparken soru sorma; anında doğru ve açık yanıt alma hakkı.",
      "Yönetim ekibimiz hakkında bilgi alma hakkı.",
      "Misyon, vizyon ve bağışın kullanım amacı hakkında bilgi edinme.",
    ],
  },
  {
    label: "Güvence",
    items: [
      "Yıllık finansal bilgilere ulaşma hakkı.",
      "Bağışın amacı doğrultusunda kullanılacağı güvencesi.",
      "Uygun bir şekilde teşekkür edilmesi.",
    ],
  },
  {
    label: "Gizlilik",
    items: [
      "Bağışlarının gizliliğini talep etme hakkı.",
      "Yapılan bağışları istediği zaman görme hakkı.",
      "İletişim bilgilerinin silinmesini talep etme hakkı.",
    ],
  },
];

const DestekOl = () => {
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState<string | null>(null); // e.g. "holder-1"

  const close = useCallback(() => setShowModal(false), []);

  const copy = useCallback(async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // no-op
    }
  }, []);

  return (
    <>
      <BaseHero title={"Destek\nOl"} subtitle="Kâr amacı gütmeyen, bağımsız bir öğrenci dergisine destek olun." />

      {/* statement */}
      <Reveal as="section" className={`${s.intro} md-gutters`}>
        <div className="anim-line">
          <TitlePill>Bağış</TitlePill>
        </div>
        <SplitText
          as="p"
          className={`${s.introCopy} t-p2`}
          text="Mavi Dalga kâr amacı gütmeyen bir öğrenci dergisidir. Çalışmalarımıza destek olmak isterseniz, aşağıdaki bilgilerle bağışta bulunabilirsiniz."
        />
      </Reveal>

      {/* donor rights: three columns */}
      <Reveal as="div" className={`${s.rightsHead} md-gutters`}>
        <h2 className="t-p3 anim-line">Bağışçı Hakları</h2>
      </Reveal>
      <section className={`${s.cols} md-gutters`}>
        {RIGHTS.map((group, gi) => (
          <Reveal key={group.label} className={`${s.col} ${gi > 0 ? "v-rule" : ""}`} threshold={0.15}>
            <div className="anim-line" style={{ transitionDelay: `${gi * 0.1}s` }}>
              <TitlePill fill="blue">{group.label}</TitlePill>
            </div>
            <ol className={s.list}>
              {group.items.map((t, i) => {
                const n = gi * 3 + i + 1;
                return (
                  <li
                    key={t}
                    className={`${s.item} anim-line`}
                    style={{ transitionDelay: `${0.15 + gi * 0.1 + i * 0.08}s` }}
                  >
                    <span className={`${s.num} t-pill-m`}>{String(n).padStart(2, "0")}</span>
                    <span className="t-p2-alt">{t}</span>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        ))}
      </section>

      {/* CTA + sign-off */}
      <Reveal as="section" className={`${s.cta} md-gutters`}>
        <div className="anim-line">
          <TitlePill>Hesap bilgileri</TitlePill>
        </div>
        <p className={`${s.ctaTitle} t-p3 anim-line`} style={{ transitionDelay: ".1s" }}>
          Bağışta bulunmak için MD hesap bilgilerine ulaşın.
        </p>
        <div className={`${s.ctaBtn} anim-line`} style={{ transitionDelay: ".2s" }}>
          <Btn theme="blue" filled onClick={() => setShowModal(true)}>
            MD Hesap Bilgileri
          </Btn>
        </div>
        <p className={`${s.signoff} t-p1-alt anim-line`} style={{ transitionDelay: ".3s" }}>
          Sevgiyle,
          <br />
          Mavi Dalga Editör Ekibi
        </p>
      </Reveal>

      <AccountsModal open={showModal} onClose={close} accounts={ACCOUNTS} copied={copied} onCopy={copy} />
    </>
  );
};

export default DestekOl;
