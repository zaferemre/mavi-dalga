import React from "react";
import type { GetStaticProps } from "next";
import Layout from "../components/shed/Layout";
import { SITE_URL } from "../components/shed/Seo";
import HomeHero from "../components/home/HomeHero";
import {
  HomeIntro,
  HomeNews,
  HomePost,
  HomeReel,
  HomeServices,
  HomeTeam,
  TeamMember,
} from "../components/home/HomeSections";
import WelcomeToast from "../components/home/WelcomeToast";
import { client } from "../sanity/lib/client";

type Props = { posts: HomePost[]; team: TeamMember[] };

export default function Home({ posts, team }: Props) {
  return (
    <Layout
      hideHeader
      seo={{
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Mavi Dalga Dergi",
          url: SITE_URL,
          logo: `${SITE_URL}/logologo.png`,
          email: "info@mavidalga.org",
          foundingDate: "1989",
          sameAs: [
            "https://www.instagram.com/mavidalgadergi/",
            "https://twitter.com/mavidalgadergi",
            "https://www.linkedin.com/company/mavidalga/",
          ],
        },
      }}
      stickyTitle="SU ÇOK GÜZEL, GELSENE!"
      footerLink={{ label: "Blogu Oku", href: "/mdblog", image: "/denizAna.jpg" }}
    >
      <HomeHero />
      <HomeIntro />
      <HomeReel />
      <HomeServices />
      <HomeTeam team={team} />
      <HomeNews posts={posts} />
      <WelcomeToast />
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  let posts: HomePost[] = [];
  let team: TeamMember[] = [];
  try {
    [posts, team] = await Promise.all([
      client.fetch<HomePost[]>(
        `*[_type == "post" && defined(publishedAt)] | order(publishedAt desc)[0...2]{
          _id, title, slug, description,
          "image": mainImage.asset->url,
          "categories": categories[]->title,
          language
        }`
      ),
      client.fetch<TeamMember[]>(`*[_type == "team"] | order(name asc){ _id, name, role }`),
    ]);
  } catch (e) {
    console.error("Home data fetch failed", e);
  }
  return { props: { posts: posts ?? [], team: team ?? [] }, revalidate: 60 };
};
