import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.mavidalga.org").replace(/\/$/, "");
export const SITE_NAME = "Mavi Dalga Dergi";
export const DEFAULT_DESCRIPTION =
  "Mavi Dalga, 1989'dan beri Marmara Üniversitesi Tıp Fakültesi öğrencilerinin kâr amacı gütmeden çıkardığı bağımsız dergi. Kültür, sanat ve bilim üzerine yazılar, arşiv ve MDBlog.";
export const DEFAULT_OG_IMAGE = "/og-default.jpg";

export const absoluteUrl = (pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;

export type SeoProps = {
  title?: string;
  description?: string | null;
  /** absolute URL or a path in /public */
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noindex?: boolean;
  jsonLd?: Record<string, any> | Record<string, any>[];
};

const clip = (t: string, n = 160) => (t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t);

/** <title>, description, canonical, Open Graph, Twitter card and JSON-LD. */
export default function Seo({
  title,
  description,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  noindex,
  jsonLd,
}: SeoProps) {
  const router = useRouter();
  const path = (router.asPath || "/").split(/[?#]/)[0];
  const url = absoluteUrl(path === "/" ? "/" : path);
  const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
  const desc = clip((description || DEFAULT_DESCRIPTION).replace(/\s+/g, " ").trim());
  const img = absoluteUrl(image || DEFAULT_OG_IMAGE);

  return (
    <Head>
      <title key="title">{fullTitle}</title>
      <meta key="description" name="description" content={desc} />
      <link key="canonical" rel="canonical" href={url} />
      {noindex ? <meta key="robots" name="robots" content="noindex, nofollow" /> : null}

      <meta key="og:site_name" property="og:site_name" content={SITE_NAME} />
      <meta key="og:locale" property="og:locale" content="tr_TR" />
      <meta key="og:type" property="og:type" content={type} />
      <meta key="og:title" property="og:title" content={title || SITE_NAME} />
      <meta key="og:description" property="og:description" content={desc} />
      <meta key="og:url" property="og:url" content={url} />
      <meta key="og:image" property="og:image" content={img} />
      {imageAlt ? <meta key="og:image:alt" property="og:image:alt" content={imageAlt} /> : null}
      {publishedTime ? (
        <meta key="article:published_time" property="article:published_time" content={publishedTime} />
      ) : null}
      {modifiedTime ? (
        <meta key="article:modified_time" property="article:modified_time" content={modifiedTime} />
      ) : null}
      {authors?.map((a, i) => <meta key={`article:author:${i}`} property="article:author" content={a} />)}

      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:site" name="twitter:site" content="@mavidalgadergi" />
      <meta key="twitter:title" name="twitter:title" content={title || SITE_NAME} />
      <meta key="twitter:description" name="twitter:description" content={desc} />
      <meta key="twitter:image" name="twitter:image" content={img} />

      {jsonLd ? (
        <script
          key="jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ) : null}
    </Head>
  );
}
