"use client";

import React, { useCallback, useEffect, useState } from "react";
import BaseHero from "./shed/BaseHero";
import Reveal from "./shed/Reveal";
import { TitlePill } from "./shed/ui";
import { upTR } from "./shed/nav";
import { scrollToY, useSite } from "./shed/SiteContext";
import s from "./yayin/Yayin.module.css";

type Section = { id: string; title: string; body: React.ReactNode };

const MAIL = (
  <a href="mailto:info@mavidalga.org">info@mavidalga.org</a>
);

const SECTIONS: Section[] = [
  {
    id: "genel-ilkeler",
    title: "Genel İlkeler",
    body: (
      <ul>
        <li>
          Dergi, fakülte öğrencileri tarafından çıkarılmakta olup Marmara Üniversitesi Tıp Fakültesinin ve T.C. Marmara
          Üniversitesinin kurumsal görüşlerini yansıtmaz.
        </li>
        <li>
          Mavi Dalga dergilerinde, kültür-sanat-yaşam ve bilim ile ilgili bilimsel içerikli veya düşünce yazıları
          yayınlanmaktadır.
        </li>
        <li>
          Dergi içerikleri, dergi editörlerinin ve yayın ekibinin değil; yazarların kendi kişisel görüşlerini yansıtır.
        </li>
        <li>
          Mavi Dalga dergisi yukarıda belirtildiği üzere her akademik yılda bir defa sayı yayınlanmakta olup 14 Mart Tıp
          Bayramı’nda ve dönem editör ekibinin uygun gördüğü zamanlarda ek sayılar halinde yayınlanır, editör takımı
          değişiklik yapma hakkını saklı tutar.
        </li>
        <li>
          Mavi Dalga, 14 Mart Tıp Bayramı’nda çıkardığı özel sayılarla Marmara Üniversitesi Tıp Fakültesine özgü
          içeriklere sahiptir.
        </li>
        <li>Derginin ismi “Mavi Dalga”dır ve “MD” olarak kısaltılabilir.</li>
      </ul>
    ),
  },
  {
    id: "etik-ilkeler",
    title: "Etik İlkeler",
    body: (
      <ul>
        <li>
          Mavi Dalga’da hiçbir ırkı, cinsiyeti, yaşı, sağlık durumunu, bedensel engeli, sosyal düzeyi ve dini inançları
          nedeniyle kınayan ve aşağılayan yazılara yer verilmez.
        </li>
        <li>
          Bir etnik, dini ve yabancı gruba, azınlıklara veya herhangi bir kimlik ya da gruba yönelik ön yargı içeren
          yazılar yayınlanmaz. Yayınlarda farklı kesimlerin hassasiyeti göz önünde bulundurulmasına gayret gösterilir.
        </li>
        <li>
          Kişileri ve kuruluşları, eleştiri sınırlarının ötesinde küçük düşüren, aşağılayan veya iftira niteliği taşıyan
          ifadelere yer veren yazılar yayınlanmaz.
        </li>
        <li>Şiddet ve zorbalığı özendirici yayın yapmaktan kaçınılır.</li>
        <li>
          Yayınladığı tıbbi içerikli yazılarda bireylerin ve hastaların mahremiyetine ve özel hayatın gizliliğine saygı
          duyulur.
        </li>
        <li>
          Yayınlanan tıbbi içerikli yazılar uzmanlar tarafından yazılmış dahi olsa tıbbi tavsiye yerine geçmez, tanı veya
          tedavi amaçlı kullanılamaz. Mavi Dalga, bu durumlarda ortaya çıkabilecek sağlık sorunlarından sorumlu değildir.
        </li>
        <li>
          Dergide ve ilişkili platformlardaki ilan ve reklam niteliğindeki yayınların bu nitelikleri, tereddüte yer
          bırakmayacak şekilde belirtilir.
        </li>
        <li>
          Yanlış veya eksik bilgi vermekten kaynaklanan mağduriyet durumlarının giderilmesi için cevap ve tekzip
          haklarının kullanılmasına özen gösterilir.
        </li>
        <li>
          Yayınlarda şiddet anlatısı ve/veya tetikleyici içerik bulunmakta ise okuyucuyu uyaracak bir metin açık olarak
          yazının girişinde bulunur.
        </li>
      </ul>
    ),
  },
  {
    id: "yasal-telif",
    title: "Yasal İlkeler ve Telif Hakkı",
    body: (
      <ul>
        <li>Yazarlar ilk yayımlama hakkını Mavi Dalga dergisine verir. Dergimiz yazılar için telif ücreti ödemez.</li>
        <li>
          Mavi Dalga dergisinde yayımlanan yazıların içerikleriyle ilgili her türlü yasal ve bilimsel sorumluluk
          yazar/yazarlara aittir.
        </li>
        <li>
          Dergimiz makale, yazı ve diğer tüm içeriklerin yayınlanması için yazarlardan hiçbir ücret (başvuru ücreti,
          değerlendirme ücreti, yayın ücreti, masraf vb.) veya başka bir menfaat talep etmez.
        </li>
        <li>Mavi Dalga dergisinde yayımlanan yazılardan kaynak göstermek şartı ile alıntı yapılabilir.</li>
        <li>
          Mavi Dalga, dergide yer alan yazıların okurlar tarafından indirilmesine, kopyalanmasına, dağıtılmasına,
          yazdırılmasına, yasal bir amaçla kullanılmasına kâr amacı güdülmediği müddetçe izin verir.
        </li>
      </ul>
    ),
  },
  {
    id: "editoryal-kurallar",
    title: "Editoryal Kurallar",
    body: (
      <ul>
        <li>
          Yazıların çıkarılacak sayılara atanması, yazım düzenlemeleri ve intihal incelemeleri Denetleme ve Redaksiyon
          Kurulu tarafından yapılır.
        </li>
        <li>
          Denetleme ve Redaksiyon Kurulu sayılarda ve internet sitesinde hangi yazılara yer verileceğine adil ve
          tarafsız bir biçimde karar verir.
        </li>
        <li>
          Dergimiz okurlarının geçmiş sayılarda yer alan yazılara dair düşünce ve görüşlerini belirten yazılara
          dergimizde yer verilebilir. Düşünce yazıları genel yayın ilkelerine tâbidir.
        </li>
        <li>Sorular, öneriler ve yorumlar için {MAIL} adresi kullanılabilir.</li>
      </ul>
    ),
  },
  {
    id: "yazim-kurallari",
    title: "Yazım Kuralları",
    body: (
      <>
        <ul>
          <li>
            Mavi Dalga dergisinde Türkçe ve İngilizce dillerinde yazılar yayımlanır. Türkçe yazılarda Türk Dil Kurumu
            Yazım Kılavuzu’na sadık kalınır.
          </li>
          <li>
            Mavi Dalga dergisi, sanatsal kaygı ve kolay anlaşılabilirlik gibi sebeplerle galat-ı meşhur ifadeleri
            kullanmayı tercih edebilir.
          </li>
        </ul>
        <p>Kaynakça belirtilirken yazarlar tarafından izlenmesi gereken yöntemler aşağıda sıralanmıştır:</p>
        <ul>
          <li>
            Belirtilen kaynakçaların güncelliğini koruduğundan emin olmak yazarların sorumluluğundadır. (Örneğin kaynakça
            olarak bir internet sayfası gösterildiğinde içerik tarafımıza yollanmadan önce kaynakçası gösterilen içeriğin
            hala orada durduğundan emin olunmalıdır.)
          </li>
          <li>
            Hem bilimsellik savı taşıyan hem de alıntılanan diğer içerikler için APA formatında kaynakça belirtilmesi
            gerekmektedir.
          </li>
        </ul>
        <p>İntihal politikamız aşağıda belirtilmiştir:</p>
        <ul>
          <li>
            İntihal, emek hırsızlığı gibi etik ihlaller Mavi Dalga tarafından kabul edilemez bulunur. Yayımlanan
            yazıların özgünlüğü yazarın kendi sorumluluğundadır.
          </li>
          <li>
            Mavi Dalga Denetleme ve Redaksiyon Kurulu tarafından kaynakça belirtmek için izlenecek düzenlemeler üstte
            belirtilmiştir.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "yazarlar",
    title: "Yazarlar",
    body: (
      <ul>
        <li>Yukarıda belirtilen amaç ve kapsam çerçevesinde hazırlanan yazıların özgün olması gerekmektedir.</li>
        <li>Yazarlar Türkçe ve İngilizce dillerinde yazılar gönderebilirler.</li>
        <li>
          Açık çağrı yöntemi uygulanan veya dizinlenmiş bölümlerde yazan yazarlara içeriklerini içeren sayılardan
          kendileri için bir adet ayrılır.
        </li>
        <li>
          Tüm yazarlar, içeriklerinin reklam veya işbirliği gibi sebeplerle Mavi Dalga dışı platformlarda da
          yayımlanabileceğini kabul etmiş sayılırlar.
        </li>
        <li>Sayılan tüm maddeler bağlamında yazarlar, içeriklerinin yayın haklarını Mavi Dalga’ya devretmiş sayılırlar.</li>
        <li>
          Genel İlkeler: 5. Madde ile bağlantılı olarak, içeriklerde editörler tarafından biçimsel bir değişiklik
          yapıldıysa yazar yazının son hali ile alakalı bilgilendirir. Bilgilendirmeyi takip etmek yazarın
          sorumluluğundadır.
        </li>
      </ul>
    ),
  },
  {
    id: "dijital-medya",
    title: "Dijital Medya",
    body: (
      <ul>
        <li>
          Mavi Dalga’nın resmi hesaplarından yapılan paylaşımlarda amaç, Mavi Dalga’nın görünürlüğünü ve bilinirliğini
          artırmak ve okurlarla iletişimde bulunulmasını kolaylaştırmaktır.
        </li>
        <li>
          Mavi Dalga’nın yayın yaptığı sosyal medya platformları belirtildiği gibidir:
          <ul>
            <li>Instagram (@mavidalgadergi)</li>
            <li>Twitter (@mavidalgadergi)</li>
            <li>LinkedIn (Mavi Dalga)</li>
          </ul>
        </li>
        <li>
          Yazarlar: 4. Madde ile bağlantılı olarak yazılar yayınlandıktan sonra yukarıda belirtilen hesaplardan dergi
          takipçilerine duyurulabilir. Yazar bunu yazısını teslim etmesiyle birlikte onaylamış kabul edilir.
        </li>
        <li>
          Sosyal medya içeriklerinde kullanılan dil ve anlatım Mavi Dalga Yayın İlkeleri’nin diğer maddeleriyle
          örtüşecek doğrultudadır.
        </li>
        <li>
          Mavi Dalga editörleri sosyal medyayı haber alma aracı olarak kullanabilir. Dijital mecradan alınan her bilgi,
          kullanılmadan önce güvenilir kaynaklardan teyit edilir.
        </li>
      </ul>
    ),
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function YayinIlkelerimizMain() {
  const { lenis } = useSite();
  const [active, setActive] = useState(SECTIONS[0].id);

  // highlight the section whose top has passed ~35% of the viewport
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current = SECTIONS[0].id;
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top <= line) current = sec.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const goTo = useCallback(
    (id: string, immediate = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      // absolute document position from the native scroll value: Lenis' element
      // measurement uses its animated scroll, which lags after native scrolls
      // (e.g. focus/keyboard scrolling the TOC into view right before the click)
      const y = el.getBoundingClientRect().top + window.scrollY;
      scrollToY(lenis.current, y, { offset: -80, immediate });
      window.history.replaceState(window.history.state, "", `#${id}`);
    },
    [lenis]
  );

  // deep link: /yayin-ilkelerimiz#etik-ilkeler
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || !SECTIONS.some((x) => x.id === id)) return;
    const t = window.setTimeout(() => goTo(id), 600);
    return () => window.clearTimeout(t);
  }, [goTo]);

  return (
    <>
      <BaseHero
        title={"YAYIN\nİLKELERİ"}
        subtitle={
          <div className={s.subtitle}>
            <p>
              Mavi Dalga dergisi, Marmara Üniversitesi Tıp Fakültesi öğrencileri tarafından her akademik yılda
              Kültür-Sanat-Yaşam ve Bilim konulu bir sayı, 14 Mart Tıp Bayramı’nda bir sayı ve dönemin editör ekibinin
              uygun gördüğü ek sayılar ile mavidalga.org adresli internet sitesinde yayın yapan kâr amacı gütmeyen bir
              kuruluştur. Mavi Dalga dergisi, Marmara Üniversitesi Tıp Fakültesi öğrencilerinin inisiyatifiyle
              çıkartılır.
            </p>
            <p>Mavi Dalga dergisi olarak 01.04.2021 tarihinde kabul ettiğimiz yayın ilkeleri şunlardır:</p>
          </div>
        }
      />

      <div className={`${s.body} md-grid`}>
        {/* sticky table of contents */}
        <Reveal as="nav" className={s.toc} aria-label="İçindekiler">
          <div className="anim-line">
            <TitlePill>İçindekiler</TitlePill>
          </div>
          <ol className={s.tocList}>
            {SECTIONS.map((sec, i) => {
              const label = upTR(sec.title);
              const isActive = active === sec.id;
              return (
                <li
                  key={sec.id}
                  className={`${s.tocItem} ${isActive ? s.tocActive : ""} anim-line`}
                  style={{ transitionDelay: `${0.1 + i * 0.05}s` }}
                >
                  <a
                    href={`#${sec.id}`}
                    className={`${s.tocLink} t-pill-m`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(sec.id);
                    }}
                  >
                    <span className={s.tocNum}>{pad(i + 1)}</span>
                    {/* same markup as shared CloneLink (label slides up on hover); local because it needs preventDefault */}
                    <span className={s.tocLabel}>
                      <span className="clone" data-label={label}>
                        <span className="clone__label">{label}</span>
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </Reveal>

        {/* sections */}
        <div className={s.content}>
          {SECTIONS.map((sec, i) => (
            <Reveal as="section" key={sec.id} id={sec.id} className={s.section} threshold={0.02} aria-labelledby={`${sec.id}-h`}>
              <header className={s.sectionHead}>
                <div className="anim-line">
                  <TitlePill>
                    {pad(i + 1)} / {pad(SECTIONS.length)}
                  </TitlePill>
                </div>
                <h2 id={`${sec.id}-h`} className={`${s.heading} t-h5 anim-line`} style={{ transitionDelay: ".1s" }}>
                  {upTR(sec.title)}
                </h2>
              </header>
              <div className={`${s.prose} md-prose anim-fade`} style={{ transitionDelay: ".2s" }}>
                {sec.body}
              </div>
            </Reveal>
          ))}

          <Reveal className={s.closing}>
            <div className="anim-line">
              <TitlePill>Not</TitlePill>
            </div>
            <p className={`${s.closingText} t-p1-alt anim-line`} style={{ transitionDelay: ".1s" }}>
              Bu yayın ilkeleri Mavi Dalga dergisi editör ekibi tarafından <strong>01.04.2021</strong> tarihinde kabul
              edilmiş olup Mavi Dalga bu ilkeleri değiştirme hakkını saklı tutar.
            </p>
          </Reveal>
        </div>
      </div>
    </>
  );
}
