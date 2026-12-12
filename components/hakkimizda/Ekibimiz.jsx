"use client";

import { useCallback, useEffect, useState } from "react";
import Reveal from "../shed/Reveal";
import { TitlePill } from "../shed/ui";
import TeamCard from "../TeamCard";
import MemberModal from "./MemberModal";
import { getTeamMembers } from "../../sanity/lib/getTeam";
import s from "./Hakkimizda.module.css";

export default function Ekibimiz({ initialMembers = null }) {
  const prerendered = Array.isArray(initialMembers) && initialMembers.length > 0;
  const [members, setMembers] = useState(prerendered ? initialMembers : []);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(!prerendered);

  useEffect(() => {
    // the page is statically rendered with the team; only fetch if that failed
    if (prerendered) return;
    (async () => {
      try {
        const data = await getTeamMembers();
        setMembers(data || []);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => setSelected(null), []);

  return (
    <section className={s.team} aria-labelledby="ekibimiz-title">
      <Reveal className={`${s.teamHeader} md-gutters`}>
        <div className="anim-line">
          <TitlePill>
            <span id="ekibimiz-title">Ekibimiz</span>
          </TitlePill>
        </div>
        {!loading && members.length ? (
          <span className="t-pill-m anim-line" style={{ transitionDelay: ".1s" }}>
            {members.length} KİŞİ
          </span>
        ) : null}
      </Reveal>

      <div className={`${s.grid} md-grid`} aria-busy={loading}>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`${s.cell} ${s.skel}`} style={{ animationDelay: `${(i % 3) * 0.15}s` }} aria-hidden>
                <div className={s.skelFig} />
                <div className={s.skelCap} />
              </div>
            ))
          : members.length
            ? members.map((m, i) => (
                <Reveal key={m._id} className={s.cell} threshold={0.1}>
                  <TeamCard
                    member={m}
                    onClick={() => setSelected(m)}
                    className="anim-line"
                    style={{ transitionDelay: `${0.05 + (i % 3) * 0.12}s` }}
                  />
                </Reveal>
              ))
            : (
              <p className={`${s.empty} t-body-alt`}>Ekip bilgileri şu anda yüklenemedi.</p>
            )}
      </div>

      <MemberModal member={selected} onClose={close} />
    </section>
  );
}
