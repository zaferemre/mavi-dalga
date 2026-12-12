import { sanityFetch } from "../../../sanity/lib/fetch";
import { client } from "../../../sanity/lib/client";
import PropTypes from "prop-types";
import Layout from "../../../components/shed/Layout";
import BaseHero from "../../../components/shed/BaseHero";
import Reveal from "../../../components/shed/Reveal";
import { TitlePill, ULink } from "../../../components/shed/ui";
import { upTR } from "../../../components/shed/nav";
import { sanityImg, sanityShareImg, sanitySrcSet } from "../../../components/shed/format";
import s from "../../../components/hakkimizda/Hakkimizda.module.css";

// Sanity query to fetch a single team member by slug
const teamMemberQuery = `*[_type == "team" && slug.current == $slug][0] {
  name,
  role,
  bio,
  slug,
  image {
    asset -> {
      url
    }
  }
}`;

// Sanity query to fetch all team member slugs
const teamMemberPathsQuery = `*[_type == "team"]{ "slug": slug.current }`;

export async function getStaticPaths() {
  try {
    const members = await client.fetch(teamMemberPathsQuery);
    const paths = members
      .filter((member) => member.slug)
      .map((member) => ({ params: { slug: member.slug } }));
    return { paths, fallback: "blocking" };
  } catch (error) {
    console.error("Error fetching team member paths:", error);
    return { paths: [], fallback: "blocking" };
  }
}

export async function getStaticProps({ params }) {
  try {
    const slug = params?.slug;
    if (!slug) return { notFound: true };

    const member = await sanityFetch({ query: teamMemberQuery, params: { slug } });
    // sanityFetch returns [] on errors/empty results
    if (!member || Array.isArray(member)) return { notFound: true };

    return {
      props: { member },
      revalidate: 10,
    };
  } catch (error) {
    console.error("Error fetching team member:", error);
    return { notFound: true };
  }
}

export default function TeamMemberPage({ member }) {
  const img = member.image?.asset?.url;
  return (
    <Layout
      title={member.name}
      header={{ pill: "EKİBİMİZ" }}
      seo={{
        description: member.bio || `${member.name}${member.role ? `, ${member.role}` : ""} — Mavi Dalga ekibi.`,
        image: sanityShareImg(img),
        type: "profile",
      }}
      footerLink={{ label: "Katkı Yap", href: "/katkiyap", image: "/orangeLady.jpg" }}
    >
      <BaseHero title={member.name || ""} titleClass="t-h4" subtitle={member.role} />

      <Reveal as="section" className={`${s.member} md-grid`} threshold={0.05}>
        <div className={`${s.memberFig} anim-fade`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sanityImg(img, 1200) || "/logoBig.webp"} srcSet={sanitySrcSet(img)} sizes="(min-width: 1024px) 45vw, 100vw" alt={member.name} />
        </div>
        <div className={`${s.memberText} v-rule`}>
          <div className="anim-line" style={{ transitionDelay: ".15s" }}>
            <TitlePill fill="dark">Hakkında</TitlePill>
          </div>
          {member.bio ? (
            <p className={`${s.memberBio} t-p1-alt anim-line`} style={{ transitionDelay: ".25s" }}>
              {member.bio}
            </p>
          ) : null}
          <div className={`${s.memberBack} anim-line`} style={{ transitionDelay: ".35s" }}>
            <ULink href="/hakkimizda">{upTR("Tüm ekip")}</ULink>
          </div>
        </div>
      </Reveal>
    </Layout>
  );
}

TeamMemberPage.propTypes = {
  member: PropTypes.shape({
    name: PropTypes.string,
    role: PropTypes.string,
    bio: PropTypes.string,
    slug: PropTypes.shape({
      current: PropTypes.string,
    }),
    image: PropTypes.shape({
      asset: PropTypes.shape({
        url: PropTypes.string,
      }),
    }),
  }).isRequired,
};
