"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TitlePill } from "./ui";
import { sanityImg, sanitySrcSet } from "./format";

export type ListItemProps = {
  href?: string;
  external?: boolean;
  onClick?: () => void;
  image?: string | null;
  imageAlt?: string;
  tags?: string[];
  title: string;
  excerpt?: string;
  cursor?: string;
  className?: string;
  style?: React.CSSProperties;
  /** override aspect ratio of the image box, e.g. "1 / 1" or "3 / 4" */
  aspect?: string;
  /** responsive sizes hint for Sanity images */
  sizes?: string;
  /** language of the title/excerpt (sets the lang attribute) */
  lang?: string;
  children?: React.ReactNode;
};

export default function ListItem({
  href,
  external,
  onClick,
  image,
  imageAlt = "",
  tags,
  title,
  excerpt,
  cursor = "OKU",
  className = "",
  style,
  aspect,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  lang,
  children,
}: ListItemProps) {
  const [loaded, setLoaded] = useState(false);
  const body = (
    <>
      <div className="list-item__fig-wrapper">
        {tags?.length ? (
          <div className="list-item__tags">
            {tags.map((t) => (
              <TitlePill key={t} fill="dark">
                {t}
              </TitlePill>
            ))}
          </div>
        ) : null}
        <div className="list-item__fig" style={aspect ? { aspectRatio: aspect } : undefined}>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sanityImg(image, 900) || image}
              srcSet={sanitySrcSet(image)}
              sizes={sizes}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              ref={(el) => {
                if (el?.complete && !loaded) setLoaded(true);
              }}
              style={{ opacity: loaded ? 1 : 0 }}
            />
          ) : null}
        </div>
      </div>
      <div className="list-item__content" lang={lang}>
        <span className="list-item__title">{title}</span>
        {excerpt ? (
          <>
            {" "}
            <span className="list-item__excerpt">— {excerpt}</span>
          </>
        ) : null}
        {children}
      </div>
    </>
  );

  const common = {
    className: "list-item__link",
    "data-cursor": cursor,
  } as any;

  let inner: React.ReactNode;
  if (href && !external) {
    inner = (
      <Link href={href} {...common} onClick={onClick}>
        {body}
      </Link>
    );
  } else if (href) {
    inner = (
      <a href={href} target="_blank" rel="noopener noreferrer" {...common} onClick={onClick}>
        {body}
      </a>
    );
  } else {
    inner = (
      <button type="button" {...common} onClick={onClick}>
        {body}
      </button>
    );
  }

  return (
    <article className={`list-item ${className}`} style={style}>
      {inner}
    </article>
  );
}
