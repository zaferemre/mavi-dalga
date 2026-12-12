import React from "react";
import { PortableText } from "@portabletext/react";
import imageUrlBuilder from "@sanity/image-url";
import { client } from "../../../sanity/lib/client";
import Layout from "../../../components/shed/Layout";
import BaseHero from "../../../components/shed/BaseHero";
import Reveal from "../../../components/shed/Reveal";
import ListItem from "../../../components/shed/ListItem";
import { TitlePill } from "../../../components/shed/ui";
import { upTR } from "../../../components/shed/nav";
import { detectLang, sanityShareImg, slugify, upTitle, writersFor, GENERIC_AUTHORS } from "../../../components/shed/format";
import { SITE_URL } from "../../../components/shed/Seo";
import s from "../../../components/mdblog/MDBlog.module.css";

const builder = imageUrlBuilder(client);

const POOL_QUERY = `*[_type == "post" && defined(slug.current) && defined(publishedAt)]
  | order(publishedAt desc){
    _id, title, slug, description, publishedAt, language,
    "image": mainImage.asset->url,
    "categories": categories[]->title,
    author->{ name, "slug": slug.current }
  }`;

const AUTHORS_QUERY = `*[_type == "author"]{ name, image, bio }`;

export async function getStaticPaths() {
  try {
    const pool = await client.fetch(POOL_QUERY);
    const slugs = new Set();
    (pool || []).forEach((p) => writersFor(p).forEach((w) => w.slug && slugs.add(w.slug)));
    return { paths: [...slugs].map((slug) => ({ params: { slug } })), fallback: "blocking" };
  } catch (e) {
    console.error("Error building writer paths:", e);
    return { paths: [], fallback: "blocking" };
  }
}

export async function getStaticProps({ params }) {
  const slug = params?.slug;
  if (!slug) return { notFound: true };
  try {
    const [pool, authors] = await Promise.all([client.fetch(POOL_QUERY), client.fetch(AUTHORS_QUERY)]);
    let name = null;
    const posts = (pool || []).filter((p) => {
      const w = writersFor(p).find((x) => x.slug === slug);
      if (w && !name) name = w.name;
      return !!w;
    });
    if (!posts.length || !name) return { notFound: true, revalidate: 60 };

    // optional Sanity author profile with the same name (photo + bio)
    const profile =
      (authors || []).find(
        (a) =>
          a?.name &&
          !GENERIC_AUTHORS.includes(a.name.trim().toLocaleLowerCase("tr-TR")) &&
          slugify(a.name) === slug
      ) || null;

    return {
      props: {
        writer: {
          name,
          slug,
          image: profile?.image?.asset ? builder.image(profile.image).width(900).height(900).fit("crop").auto("format").url() : null,
          bio: profile?.bio || null,
        },
        posts,
      },
      revalidate: 60,
    };
  } catch (e) {
    console.error("Error fetching writer:", e);
    return { notFound: true, revalidate: 30 };
  }
}

export default function WriterPage({ writer, posts }) {
  const count = posts.length;
  const latest = posts.find((p) => p.image);
  return (
    <Layout
      title={writer.name}
      header={{ pill: "YAZAR" }}
      seo={{
        description: `${writer.name}, Mavi Dalga'da ${count} yazı yazdı. ${posts
          .slice(0, 3)
          .map((p) => p.title)
          .join(", ")}${count > 3 ? "…" : "."}`,
        image: sanityShareImg(latest?.image) || writer.image,
        type: "profile",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Person",
          name: writer.name,
          url: `${SITE_URL}/mdblog/yazar/${writer.slug}`,
        },
      }}
      footerLink={{ label: "Tüm Yazılar", href: "/mdblog", image: "/denizAna.jpg" }}
    >
      <BaseHero
        title={writer.name}
        lang={detectLang(writer.name)}
        titleClass={writer.name.length > 14 ? "t-h4" : "t-h3"}
        subtitle={`Mavi Dalga'da ${count} yazı.`}
      />

      {writer.image || writer.bio ? (
        <Reveal as="section" className={`md-grid ${s.writerIntro}`} threshold={0.05}>
          {writer.image ? (
            <div className={`${s.writerFig} anim-fade`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={writer.image} alt={writer.name} loading="lazy" />
            </div>
          ) : null}
          {writer.bio ? (
            <div className={`${s.writerBio} v-rule`}>
              <div className="anim-line">
                <TitlePill fill="dark">Hakkında</TitlePill>
              </div>
              <div className="t-p1-alt anim-line" style={{ transitionDelay: ".15s", marginTop: 16 }}>
                <PortableText value={writer.bio} />
              </div>
            </div>
          ) : null}
        </Reveal>
      ) : null}

      <Reveal as="section" threshold={0.02}>
        <div className={`${s.relatedHead} md-gutters anim-line`}>
          <TitlePill>Yazıları</TitlePill>
          <span className="t-pill-m">{count} YAZI</span>
        </div>
        <div className={`md-grid ${s.relatedGrid}`}>
          {posts.map((p, i) => (
            <div key={p._id} className={`${s.cell} anim-line`} style={{ transitionDelay: `${0.08 + (i % 3) * 0.08}s` }}>
              <ListItem
                href={`/mdblog/${p.slug.current}`}
                image={p.image || "/logoBig.webp"}
                imageAlt={p.title || ""}
                tags={(p.categories || []).filter(Boolean).slice(0, 2).map((c) => upTR(c))}
                title={upTitle(p.title || "Başlıksız Yazı", p.language)}
                lang={detectLang(p.title, p.language)}
                excerpt={
                  p.publishedAt
                    ? new Date(p.publishedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </Reveal>
    </Layout>
  );
}
