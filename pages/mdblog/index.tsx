import React from "react";
import Layout from "../../components/shed/Layout";
import BaseHero from "../../components/shed/BaseHero";
import MDBlogView from "../../components/mdblog/MDBlogView";
import blogStyles from "../../components/mdblog/MDBlog.module.css";
import { client } from "../../sanity/lib/client";

type Post = {
  _id: string;
  title?: string;
  slug?: { current?: string };
  publishedAt?: string;
  description?: string;
  mainImage?: { asset?: { url?: string }; alt?: string };
  author?: { name?: string; image?: { asset?: { url?: string } } };
  categories?: { title: string }[];
  tags?: string[];
};

const PAGE_SIZE = 24;

export async function getStaticProps() {
  try {
    const total: number = await client
      .fetch(`count(*[_type == "post" && defined(publishedAt)])`)
      .catch(() => null);
    const posts: Post[] = await client.fetch(`
      *[_type == "post" && defined(publishedAt)]
        | order(publishedAt desc, _id desc)[0...${PAGE_SIZE}]{
        _id,
        title,
        slug,
        publishedAt,
        description,
        mainImage{
          asset->{ url },
          alt
        },
        author->{
          name,
          "slug": slug.current,
          image{ asset->{ url } }
        },
        language,
        categories[]->{ title },
        tags
      }`);

    return {
      props: { posts: Array.isArray(posts) ? posts : [], total: typeof total === "number" ? total : null },
      revalidate: 60, // ISR
    };
  } catch (error) {
    console.error("Error fetching posts:", error);
    return { props: { posts: [], total: null }, revalidate: 60 };
  }
}

export default function MDBlogPage({ posts, total }: { posts: Post[]; total: number | null }) {
  return (
    <Layout
      title="MDBlog"
      header={{ pill: "YAZILAR" }}
      seo={{
        description:
          "Mavi Dalga'nın blogu: tıp öğrencilerinden bilim, edebiyat, sanat ve kültür üzerine yazılar. Her hafta yeni yazılarla arayı soğutmuyoruz.",
        image: "/denizAna.jpg",
      }}
      footerLink={{ label: "Katkı Yap", href: "/katkiyap", image: "/orangeLady.jpg" }}
    >
      <BaseHero
        className={blogStyles.blogHero}
        title="MDBLOG"
        subtitle="Her hafta yeni yazılarla arayı soğutmuyoruz."
      />
      <MDBlogView posts={posts as any} total={total} />
    </Layout>
  );
}
