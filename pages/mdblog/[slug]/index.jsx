import { sanityFetch } from "../../../sanity/lib/fetch";
import { postPathsQuery } from "../../../sanity/lib/queries";
import { client } from "../../../sanity/lib/client";
import Post from "../../../components/mdblog/Post";
import BlogLayout from "../../../components/BlogLayout";
import PropTypes from "prop-types";
import imageUrlBuilder from "@sanity/image-url";
import { writersFor, writerNames } from "../../../components/shed/format";
import { SITE_NAME, SITE_URL } from "../../../components/shed/Seo";

const builder = imageUrlBuilder(client);

// Same as `postQuery` in sanity/lib/queries, plus the publish date, categories,
// language, author slug and a plain-text excerpt (for share previews).
const POST_PAGE_QUERY = `*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  description,
  publishedAt,
  _updatedAt,
  slug,
  language,
  mainImage,
  "categories": categories[]->title,
  "excerpt": pt::text(body),
  body[]{
    ...,
    _type == "image" => {
      ...,
      asset->{
        ...,
        metadata
      }
    }
  },
  "authorName": author->name,
  "authorSlug": author->slug.current,
  "authorImage": author->image,
  "authorTwitter": author->twitter
}`;

// Lightweight list used to find the writer's other posts
const RELATED_POOL_QUERY = `*[_type == "post" && defined(slug.current) && defined(publishedAt)]
  | order(publishedAt desc){
    _id, title, slug, description, publishedAt, language,
    "image": mainImage.asset->url,
    "categories": categories[]->title,
    author->{ name, "slug": slug.current }
  }`;

// Fetch all slugs for static generation
export async function getStaticPaths() {
  try {
    const posts = await client.fetch(postPathsQuery);

    if (!Array.isArray(posts)) {
      console.error("Sanity returned invalid posts:", posts);
      return { paths: [], fallback: "blocking" };
    }

    // postPathsQuery returns [{ params: { slug } }]
    const paths = posts
      .filter((post) => post?.params?.slug)
      .map((post) => ({
        params: { slug: post.params.slug },
      }));

    return { paths, fallback: "blocking" };
  } catch (error) {
    console.error("Error fetching post paths:", error);
    return { paths: [], fallback: "blocking" };
  }
}

const excerptOf = (text, n = 220) => {
  if (!text) return "";
  const t = String(text).replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t;
};

// Fetch post data for each page
export async function getStaticProps({ params }) {
  try {
    if (!params?.slug) {
      console.error("No slug provided in params");
      return { notFound: true };
    }

    const [post, pool] = await Promise.all([
      sanityFetch({ query: POST_PAGE_QUERY, params: { slug: params.slug } }),
      client.fetch(RELATED_POOL_QUERY).catch(() => []),
    ]);

    if (!post || !post.title) {
      console.error("Sanity returned invalid post data:", post);
      return { notFound: true };
    }

    const writers = writersFor({
      author: { name: post.authorName, slug: post.authorSlug },
      description: post.description,
    });
    const writerSlugs = new Set(writers.map((w) => w.slug));

    // the writer's other posts; otherwise posts from the same category
    let related = (pool || []).filter(
      (p) => p._id !== post._id && writersFor(p).some((w) => writerSlugs.has(w.slug))
    );
    let relatedKind = "writer";
    if (!related.length) {
      const cats = new Set(post.categories || []);
      related = (pool || []).filter(
        (p) => p._id !== post._id && (p.categories || []).some((c) => cats.has(c))
      );
      relatedKind = "category";
    }

    const { excerpt, ...rest } = post;
    return {
      props: {
        post: { ...rest, summary: excerptOf(excerpt) },
        writers,
        related: related.slice(0, 3),
        relatedKind,
      },
      revalidate: 10, // ISR (Incremental Static Regeneration)
    };
  } catch (error) {
    console.error("Error fetching post:", error);
    return { notFound: true };
  }
}

// Render the post page
export default function Page({ post, writers = [], related = [], relatedKind = "writer" }) {
  const hasImage = !!post?.mainImage?.asset;
  // the footer's "Diğer Yazılar" link shows this post's image
  const footerImage = hasImage
    ? builder.image(post.mainImage).width(800).height(488).fit("crop").auto("format").url()
    : undefined;
  const shareImage = hasImage
    ? builder.image(post.mainImage).width(1200).height(630).fit("crop").format("jpg").quality(82).url()
    : null;
  const byline = writerNames(writers);
  const url = `${SITE_URL}/mdblog/${post?.slug?.current || ""}`;

  const seo = {
    description: post?.summary || post?.description,
    image: shareImage,
    imageAlt: post?.mainImage?.alt || post?.title,
    type: "article",
    publishedTime: post?.publishedAt,
    modifiedTime: post?._updatedAt,
    authors: writers.map((w) => w.name),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post?.title,
      description: post?.summary || post?.description || undefined,
      image: shareImage ? [shareImage] : undefined,
      datePublished: post?.publishedAt,
      dateModified: post?._updatedAt || post?.publishedAt,
      inLanguage: post?.language === "en" ? "en" : "tr",
      author: writers.length
        ? writers.map((w) => ({ "@type": "Person", name: w.name, url: `${SITE_URL}/mdblog/yazar/${w.slug}` }))
        : [{ "@type": "Organization", name: byline }],
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/logologo.png` },
      },
      mainEntityOfPage: url,
      articleSection: (post?.categories || [])[0],
    },
  };

  return (
    <BlogLayout title={post?.title} footerImage={footerImage} seo={seo}>
      <Post post={post} writers={writers} related={related} relatedKind={relatedKind} />
    </BlogLayout>
  );
}

Page.propTypes = {
  post: PropTypes.shape({
    title: PropTypes.string,
    description: PropTypes.string,
    mainImage: PropTypes.object,
    body: PropTypes.array,
  }),
  writers: PropTypes.array,
  related: PropTypes.array,
  relatedKind: PropTypes.string,
};
