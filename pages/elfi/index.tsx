import React from "react";
import Head from "next/head";
import CatParty from "../../components/elfi/CatParty";

export default function FakirPartisi() {
  return (
    <>
      <Head>
        <title key="title">Fakir Partisi — Mavi Dalga</title>
        <meta key="description" name="description" content="Gizli sayfa. Onur konuğu: Fakir." />
        <meta key="robots" name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content="#0b0628" />
      </Head>
      <CatParty />
    </>
  );
}
