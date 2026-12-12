"use client";

import React from "react";
import ListItem from "../shed/ListItem";
import { TitlePill } from "../shed/ui";
import { upTR } from "../shed/nav";
import { detectLang, upTitle, writerNames, writersFor } from "../shed/format";
import type { Post } from "./MDBlogView";
import s from "./MDBlog.module.css";

/** Sanity CDN image, resized for a 3-up grid */
export const sizedImg = (url?: string | null, w = 900) =>
  url ? (url.includes("cdn.sanity.io") ? `${url}?w=${w}&auto=format&q=80` : url) : null;

export const formatDateTR = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

const clip = (t?: string, n = 150) => {
  if (!t) return undefined;
  const x = t.trim();
  return x.length > n ? x.slice(0, n).replace(/\s+\S*$/, "") + "…" : x;
};

export default function PostCard({
  post,
  onOpen,
  className = "",
  style,
}: {
  post: Post;
  onOpen: (p: Post) => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const title = post.title || "Başlıksız Yazı";
  const categories = (post.categories || []).map((c) => c?.title).filter(Boolean) as string[];
  const authorName = writerNames(writersFor(post));
  const lang = detectLang(title, post.language);
  const date = formatDateTR(post.publishedAt);

  return (
    <ListItem
      className={className}
      style={style}
      onClick={() => onOpen(post)}
      image={sizedImg(post.mainImage?.asset?.url) || "/logoBig.webp"}
      imageAlt={post.mainImage?.alt || title}
      tags={categories.slice(0, 3).map((c) => upTR(c))}
      title={upTitle(title, post.language)}
      lang={lang}
      excerpt={clip(post.description)}
      cursor="OKU"
    >
      <span className={s.cardMeta}>
        <TitlePill>{upTitle(authorName)}</TitlePill>
        {date ? (
          <time className="t-pill-s" dateTime={post.publishedAt}>
            {upTR(date)}
          </time>
        ) : null}
      </span>
    </ListItem>
  );
}
