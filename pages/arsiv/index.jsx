import React, { useState } from "react";
import Layout from "../../components/shed/Layout";
import BaseHero from "../../components/shed/BaseHero";
import MagazineList from "../../components/MagazineList";
import styles from "../../components/arsiv/Arsiv.module.css";
import { getMagazines, visibleMagazines } from "../../lib/magazines";

export async function getStaticProps() {
  let magazines = [];
  try {
    magazines = visibleMagazines(await getMagazines());
  } catch (e) {
    console.error("Archive prerender failed:", e?.message);
  }
  return { props: { magazines }, revalidate: 3600 };
}

export default function ArsivPage({ magazines = [] }) {
  // "grid" = KAPAKLAR (shed FEATURED), "list" = LİSTE (shed INDEX, dark page)
  const [view, setView] = useState("grid");

  return (
    <Layout
      title="Arşiv"
      seo={{
        description:
          "Mavi Dalga'nın geçmiş sayıları tek bir yerde. Marmara Tıp Fakültesi'nin yıllarına uzanan arşivde gezin, sayıları PDF olarak indir.",
        image: "/arsivImg.jpg",
      }}
      header={{ pill: "TÜM SAYILAR" }}
      theme={view === "list" ? "dark" : "default"}
      className={styles.page}
      footerLink={{ label: "Blogu Oku", href: "/mdblog", image: "/denizAna.jpg" }}
    >
      <BaseHero
        title="MD ARŞİV"
        subtitle={
          <>
            Marmara Tıp Fakültesi&apos;nin geçmiş yıllarına dair bir yolculuğa çıkmaya hazır mısın? Mavi Dalga&apos;nın
            tüm sayılarını bir araya getirdik. 2020 Kasım sayısından çok daha önceye gitmek istersen, seni MD
            Arşiv&apos;e bekliyoruz!
          </>
        }
      />
      <MagazineList view={view} onViewChange={setView} initialMagazines={magazines} />
    </Layout>
  );
}
