"use client";

import { PiExportBold } from "react-icons/pi";
import React, { useState } from "react";
import Link from "next/link";
import { PortableText, PortableTextBlockComponent, toPlainText } from "@portabletext/react";
import imageUrlBuilder from "@sanity/image-url";
import { client } from "../../sanity/lib/client";
import BaseHero from "../shed/BaseHero";
import Reveal from "../shed/Reveal";
import { Btn, TitlePill } from "../shed/ui";
import { upTR } from "../shed/nav";
import ListItem from "../shed/ListItem";
import { detectLang, GENERIC_AUTHORS, upTitle, writerNames, type Writer } from "../shed/format";
import { formatDateTR } from "./PostCard";
import ShareStudio, { type ShareTarget } from "../share/ShareStudio";
import s from "./MDBlog.module.css";

const builder = imageUrlBuilder(client);
const urlFor = (src: any) => builder.image(src).auto("format");

/** Helper, treat blocks that only contain whitespace as empty */
function isEmptyPortableBlock(value: any): boolean {
  const kids = value?.children;
  if (!Array.isArray(kids) || kids.length === 0) return true;
  // if every child has empty or whitespace text, consider it empty
  return kids.every(
    (k: any) => typeof k?.text === "string" && k.text.replace(/\s+/g, "") === ""
  );
}

/** long titles get a smaller (still huge, still tight) display size */
const titleClassFor = (t: string) =>
  t.length <= 16 ? "t-h3" : t.length <= 40 ? s.postTitleM : s.postTitleS;

function HeroImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={s.heroFig}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        fetchPriority="high"
        className={loaded ? s.loaded : ""}
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete && el.naturalWidth && !loaded) setLoaded(true);
        }}
      />
    </div>
  );
}

// Custom renderers
const normalBlock: PortableTextBlockComponent = ({ children, value }) => {
  // Respect manual blank lines from the editor
  if (isEmptyPortableBlock(value)) {
    return <div aria-hidden className={s.spacer} />;
  }
  return <p>{children}</p>;
};

const components: any = {
  block: {
    normal: normalBlock,
    h2: ({ children }: any) => <h2>{children}</h2>,
    h3: ({ children }: any) => <h3>{children}</h3>,
    blockquote: ({ children }: any) => <blockquote>{children}</blockquote>,
  },
  marks: {
    em: ({ children }: any) => <em>{children}</em>,
    strong: ({ children }: any) => <strong>{children}</strong>,
    link: ({ value, children }: any) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
    code: ({ children }: any) => <code>{children}</code>,
  },
  types: {
    image: ({ value }: any) => {
      // Body images, never crop
      if (!value?.asset) return null;
      const url = urlFor(value).width(1600).fit("max").url();
      const alt = value?.alt || "";
      const caption = value?.caption;
      const dim = value?.asset?.metadata?.dimensions;
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={alt}
            loading="lazy"
            width={dim?.width}
            height={dim?.height}
          />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      );
    },
  },
  list: {
    bullet: ({ children }: any) => <ul>{children}</ul>,
    number: ({ children }: any) => <ol>{children}</ol>,
  },
};

type RelatedPost = {
  _id: string;
  title?: string;
  slug?: { current?: string };
  description?: string;
  image?: string | null;
  categories?: string[] | null;
  language?: string;
};

/** writer names, each linking to the writer's page */
function WriterLinks({ writers, fallback }: { writers: Writer[]; fallback: string }) {
  if (!writers.length) return <>{fallback}</>;
  return (
    <>
      {writers.map((w, i) => (
        <React.Fragment key={w.slug}>
          {i > 0 ? " & " : null}
          <Link href={`/mdblog/yazar/${w.slug}`} className={s.writerLink}>
            {w.name}
          </Link>
        </React.Fragment>
      ))}
    </>
  );
}

export default function Post({
  post,
  writers = [],
  related = [],
  relatedKind = "writer",
}: {
  post: any;
  writers?: Writer[];
  related?: RelatedPost[];
  relatedKind?: "writer" | "category" | string;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  // stable share data per article (the studio keys its effects on it)
  const shareTarget = React.useMemo<ShareTarget | null>(() => {
    if (!post?.slug?.current) return null;
    let bodyText = "";
    try {
      bodyText = toPlainText(post.body || []);
    } catch {}
    return {
      title: post.title || "Başlıksız Yazı",
      slug: post.slug.current,
      description: post.description,
      image: post.mainImage?.asset ? urlFor(post.mainImage).url() : null,
      categories: (post.categories || []).filter(Boolean),
      publishedAt: post.publishedAt,
      language: post.language,
      writers: writers.length ? writerNames(writers) : "",
      bodyText,
    };
  }, [post, writers]);
  if (!post) {
    return (
      <p className="t-p3 md-gutters" style={{ textAlign: "center", padding: "20vh 0" }}>
        Yazı bulunamadı.
      </p>
    );
  }

  const title = post?.title || "Başlıksız Yazı";
  const description = post?.description;
  const mainImage = post?.mainImage;
  const mainImageAlt = post?.mainImage?.alt || title;
  const body = post?.body || [];
  const authorName: string = writerNames(writers, post?.authorName || "Mavi Dalga Dergi");
  const lang = detectLang(title, post?.language);
  // the generic "Mavi Dalga Dergi" author only has the logo: don't pair it with a real writer's name
  const genericAuthor = GENERIC_AUTHORS.includes(String(post?.authorName || "").trim().toLocaleLowerCase("tr-TR"));
  const authorImg =
    post?.authorImage?.asset && !genericAuthor
      ? urlFor(post.authorImage).width(120).height(120).fit("crop").url()
      : null;
  const date = formatDateTR(post?.publishedAt);
  const categories: string[] = (post?.categories || []).filter(Boolean);

  return (
    <article>
      <BaseHero title={title} lang={lang} titleClass={titleClassFor(title)} subtitle={description}>
        <div className={`${s.heroMeta} anim-line`} style={{ transitionDelay: ".45s" }}>
          {categories.slice(0, 3).map((c) => (
            <TitlePill key={c} size="m" fill="dark">
              {upTR(c)}
            </TitlePill>
          ))}
          {writers.length === 1 ? (
            <Link href={`/mdblog/yazar/${writers[0].slug}`} className={s.pillLink}>
              <TitlePill size="m">{upTitle(authorName)}</TitlePill>
            </Link>
          ) : (
            <TitlePill size="m">{upTitle(authorName)}</TitlePill>
          )}
          {date ? (
            <TitlePill size="m">
              <time dateTime={post.publishedAt}>{upTR(date)}</time>
            </TitlePill>
          ) : null}
          {shareTarget ? (
            <Btn small filled onClick={() => setShareOpen(true)}>
              Paylaş <PiExportBold aria-hidden />
            </Btn>
          ) : null}
        </div>
      </BaseHero>

      {/* full-bleed (gutter-wide) hero image */}
      {mainImage?.asset && (
        <div className="md-gutters">
          <HeroImage
            src={urlFor(mainImage).width(2400).height(1200).fit("crop").url()}
            alt={mainImageAlt}
          />
          {mainImage?.caption ? (
            <p className={`t-pill-s ${s.heroCaption}`}>{mainImage.caption}</p>
          ) : null}
        </div>
      )}

      <div className={`md-grid ${s.article}`}>
        {/* sticky meta */}
        <Reveal as="aside" className={s.aside}>
          <div className={`${s.asideBlock} anim-line`}>
            <TitlePill>MDBLOG</TitlePill>
          </div>
          <div className={`${s.asideBlock} anim-line`} style={{ transitionDelay: ".08s" }}>
            <span className="f-input__label" style={{ marginBottom: 0 }}>
              Yazar
            </span>
            <span className={s.author}>
              {authorImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={s.avatar} src={authorImg} alt={authorName} loading="lazy" />
              ) : null}
              <span className="t-p4" style={{ fontWeight: 600 }}>
                <WriterLinks writers={writers} fallback={authorName} />
              </span>
            </span>
          </div>
          {date ? (
            <div className={`${s.asideBlock} anim-line`} style={{ transitionDelay: ".16s" }}>
              <span className="f-input__label" style={{ marginBottom: 0 }}>
                Yayın tarihi
              </span>
              <time className="t-p4" dateTime={post.publishedAt}>
                {date}
              </time>
            </div>
          ) : null}
        </Reveal>

        {/* body */}
        <div className={s.body}>
          {body.length > 0 ? (
            <div className="md-prose">
              <PortableText value={body} components={components} />
            </div>
          ) : (
            <p className="t-body-alt">Bu yazı için içerik bulunamadı.</p>
          )}

          <div className={s.end}>
            <span className="t-pill-m">{upTitle(authorName)}{date ? ` — ${upTR(date)}` : ""}</span>
            <span style={{ display: "inline-flex", gap: 8 }}>
              {shareTarget ? (
                <Btn small filled onClick={() => setShareOpen(true)}>
                  Paylaş <PiExportBold aria-hidden />
                </Btn>
              ) : null}
              <Btn small href="/mdblog">Tüm Yazılar</Btn>
            </span>
          </div>
        </div>
      </div>

      {related.length ? (
        <Reveal as="section" className={s.related} threshold={0.05}>
          <div className={`${s.relatedHead} md-gutters anim-line`}>
            <TitlePill>{relatedKind === "writer" ? "Yazarın diğer yazıları" : "Benzer yazılar"}</TitlePill>
            {relatedKind === "writer" && writers.length === 1 ? (
              <Btn small href={`/mdblog/yazar/${writers[0].slug}`}>
                {`Tüm ${upTitle(writers[0].name)} yazıları`}
              </Btn>
            ) : null}
          </div>
          <div className={`md-grid ${s.relatedGrid}`}>
            {related.map((r, i) => (
              <div key={r._id} className={`${s.cell} anim-line`} style={{ transitionDelay: `${0.1 + i * 0.08}s` }}>
                <ListItem
                  href={r.slug?.current ? `/mdblog/${r.slug.current}` : "/mdblog"}
                  image={r.image || "/logoBig.webp"}
                  imageAlt={r.title || ""}
                  tags={(r.categories || []).filter(Boolean).slice(0, 2).map((c) => upTR(c))}
                  title={upTitle(r.title || "Başlıksız Yazı", r.language)}
                  lang={detectLang(r.title, r.language)}
                  excerpt={r.description}
                />
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}
      <ShareStudio open={shareOpen} target={shareTarget} onClose={() => setShareOpen(false)} />
    </article>
  );
}
