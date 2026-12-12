"use client";

import React, { useEffect, useState } from "react";
import Modal from "../shed/Modal";
import { Btn, TitlePill } from "../shed/ui";
import { upTR } from "../shed/nav";
import { detectLang, upTitle, writerNames, writersFor } from "../shed/format";
import type { Post } from "./MDBlogView";
import { formatDateTR, sizedImg } from "./PostCard";
import s from "./MDBlog.module.css";

export default function PreviewModal({
  open,
  selected,
  selectedImg,
  loadingBody,
  bodyError,
  bodyPreview,
  onClose,
  onShare,
}: {
  open: boolean;
  selected: Post | null;
  selectedImg: string | null;
  loadingBody: boolean;
  bodyError: string;
  bodyPreview: string;
  onClose: () => void;
  onShare: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const displayImg = sizedImg(selectedImg, 1400) || "/logoBig.webp";
  useEffect(() => setLoaded(false), [displayImg]);

  const slug = selected?.slug?.current ?? "";
  const categories = (selected?.categories || []).map((c) => c?.title).filter(Boolean) as string[];
  const date = formatDateTR(selected?.publishedAt);

  return (
    <Modal open={open && !!selected} onClose={onClose} label={selected?.title || "Yazı önizleme"}>
      {selected ? (
        <>
          <div className={s.pvHead}>
            {categories.slice(0, 3).map((c) => (
              <TitlePill key={c} fill="blue">
                {upTR(c)}
              </TitlePill>
            ))}
            <TitlePill>{upTitle(writerNames(writersFor(selected)))}</TitlePill>
            {date ? <span className="t-pill-s">{upTR(date)}</span> : null}
          </div>

          <div className={s.pvFig}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayImg}
              alt={selected.mainImage?.alt || selected.title || ""}
              onLoad={() => setLoaded(true)}
              ref={(el) => {
                if (el?.complete && !loaded) setLoaded(true);
              }}
              style={{ opacity: loaded ? 1 : 0 }}
            />
          </div>

          <h2 className={`t-h5 ${s.pvTitle}`} lang={detectLang(selected.title, selected.language)}>
            {upTitle(selected.title, selected.language)}
          </h2>

          <div className={`t-body-alt ${s.pvBody}`}>
            {loadingBody ? (
              <p className="t-pill-m" style={{ opacity: 0.6 }}>
                YÜKLENİYOR…
              </p>
            ) : bodyError ? (
              <p>{bodyError}</p>
            ) : (
              <p>{bodyPreview || selected.description || "—"}</p>
            )}
          </div>

          <div className={s.pvActions}>
            <Btn theme="blue" filled href={`/mdblog/${slug}`} onClick={onClose}>
              Hepsini Oku
            </Btn>
            <Btn theme="blue" onClick={onShare}>
              Paylaş
            </Btn>
            <Btn theme="blue" onClick={onClose}>
              Kapat
            </Btn>
          </div>
        </>
      ) : null}
    </Modal>
  );
}
