import React from "react";
import Layout from "../components/shed/Layout";
import BaseHero from "../components/shed/BaseHero";
import Reveal from "../components/shed/Reveal";
import { Btn } from "../components/shed/ui";

/** shed.design's error page: big blue block, giant title, way back home. */
export default function NotFound() {
  return (
    <Layout
      title="Sayfa bulunamadı"
      seo={{ description: "Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.", noindex: true }}
      header={{ pill: "404" }}
      theme="royal"
      footerLink={{ label: "Ana Sayfa", href: "/", image: "/seashoreMain.jpg" }}
    >
      <div>
        <BaseHero
          title={"SAYFA\nBULUNAMADI"}
          titleClass="t-h3 md-404__title"
          subtitle="Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Dalgaya geri dönelim."
          className="md-404"
        >
          <Reveal className="anim-line" style={{ marginTop: 28, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", transitionDelay: ".5s" } as any}>
            <Btn theme="white" href="/">
              Ana sayfa
            </Btn>
            <Btn theme="white" href="/mdblog">
              MDBlog
            </Btn>
            <Btn theme="white" href="/arsiv">
              Arşiv
            </Btn>
          </Reveal>
        </BaseHero>
      </div>
    </Layout>
  );
}
