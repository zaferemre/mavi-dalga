import Reveal from "../shed/Reveal";
import SplitText from "../shed/SplitText";
import { TitlePill } from "../shed/ui";
import s from "./Hakkimizda.module.css";

/* The about copy, split the way shed's services page reads:
   one giant statement, then three serif columns under small pills. */
export const ABOUT_STATEMENT =
  "Mavi Dalga, izini sürebildiğimiz kadarıyla 1989 yılında yayınlanmaya başlayan, Marmara Üniversitesi Tıp Fakültesinin köklü dergisidir.";

const COLUMNS = [
  {
    pill: "1989",
    text: "Bu süreçte her yıl 14 Mart Tıp Bayramı’nda yapılan balolarda heyecanla beklenen, hatta açık artırmayla satılan Mavi Dalga; okulumuz hastanesi Haydarpaşa’dan taşınmak zorunda kaldığında çıkarılmayı bırakmış, sonrasında kaçan ipin ucu ancak 2020 yılında eskilerin izi sürülerek yakalanabilmiştir.",
  },
  {
    pill: "2020",
    text: "Eski dönemde mizah içerikleriyle bilinen Mavi Dalga; yeni sayısıyla kültür, sanat ve bilim alanlarına odaklanmış, ayrıca bir de Marmara Tıp’ta Hayatta Kalma Rehberi yayınlamıştır.",
  },
  {
    pill: "Bugün",
    text: "Blogumuz, sosyal medyamız, yazar ve editör ekiplerimizle; uçuk kaçık fikirlerimizle tıp öğrencilerine yazıp çizebilecekleri, üretebilecekleri bir alan açmaya çalışıyoruz. Bunun hem yaratıcılığı tetiklediğinin hem de yepyeni arkadaşlıklara kapı açtığının bilincindeyiz, her dönemden ekip arkadaşlarımızın katkısıyla Mavi Dalga’yı küllerinden doğurmak büyük bir keyif. Yeni sayılar için de sabırsızlanıyoruz.",
  },
];

const Hakkimizda = () => {
  return (
    <section className={s.about}>
      <Reveal className="md-gutters">
        <div className="anim-line">
          <TitlePill>Hakkımızda</TitlePill>
        </div>
        <SplitText as="p" className={`${s.statement} t-p1`} text={ABOUT_STATEMENT} stagger={0.012} />
      </Reveal>

      <div className={`${s.cols} md-grid`}>
        {COLUMNS.map((c, i) => (
          <Reveal
            key={c.pill}
            className={`${s.col} ${s[`col${i + 1}`]} ${i > 0 ? "v-rule" : ""}`}
            threshold={0.1}
          >
            <div className="anim-line" style={{ transitionDelay: `${0.1 + i * 0.12}s` }}>
              <TitlePill fill="dark">{c.pill}</TitlePill>
            </div>
            <p className={`${s.colBody} t-body-alt anim-line`} style={{ transitionDelay: `${0.2 + i * 0.12}s` }}>
              {c.text}
            </p>
          </Reveal>
        ))}
        <div className={s.closing}>
          <SplitText as="p" className="t-p2" text="Su çok güzel, gelsene!" stagger={0.04} />
        </div>
      </div>
    </section>
  );
};

export default Hakkimizda;
