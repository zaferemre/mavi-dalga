"use client";

import { useEffect, useState } from "react";
import { sanityImg, sanitySrcSet } from "../shed/format";
import Modal from "../shed/Modal";
import { TitlePill, ULink } from "../shed/ui";
import { upTR } from "../shed/nav";
import s from "./Hakkimizda.module.css";

/** shed contact-style modal (white panel, blue text) for a team member. */
export default function MemberModal({ member, onClose }) {
  // keep the last member around so the exit animation still has content
  const [shown, setShown] = useState(member);
  useEffect(() => {
    if (member) setShown(member);
  }, [member]);

  const m = member || shown;
  const slug = m?.slug?.current;

  return (
    <Modal open={!!member} onClose={onClose} label={m?.name}>
      {m ? (
        <>
          <div className={s.mHead}>
            <TitlePill>Ekibimiz</TitlePill>
          </div>
          <div className={s.mFig}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sanityImg(m.image?.asset?.url, 1200) || "/logoBig.webp"}
              srcSet={sanitySrcSet(m.image?.asset?.url, [600, 900, 1200])}
              sizes="(min-width: 1024px) 40vw, 100vw"
              alt={m.name}
            />
          </div>
          <h2 id="member-title" className={`${s.mName} t-h5`}>
            {upTR(m.name || "")}
          </h2>
          {m.role ? (
            <div className={s.mRole}>
              <TitlePill size="m" fill="blue">
                {upTR(m.role)}
              </TitlePill>
            </div>
          ) : null}
          {m.bio ? <p className={`${s.mBio} t-body-alt`}>{m.bio}</p> : null}
          {slug ? (
            <div className={s.mLink}>
              <ULink href={`/hakkimizda/${slug}`}>{upTR("Profili gör")}</ULink>
            </div>
          ) : null}
        </>
      ) : null}
    </Modal>
  );
}
