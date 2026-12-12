import { client } from "../sanity/lib/client";
import { writersFor } from "../components/shed/format";
import { SITE_URL } from "../components/shed/Seo";

const STATIC_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/mdblog", priority: "0.9", changefreq: "daily" },
  { path: "/arsiv", priority: "0.8", changefreq: "monthly" },
  { path: "/hakkimizda", priority: "0.7", changefreq: "monthly" },
  { path: "/katkiyap", priority: "0.6", changefreq: "yearly" },
  { path: "/destekol", priority: "0.6", changefreq: "yearly" },
  { path: "/iletisim", priority: "0.5", changefreq: "yearly" },
  { path: "/yayin-ilkelerimiz", priority: "0.4", changefreq: "yearly" },
];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const urlTag = ({ loc, lastmod, changefreq, priority }) =>
  `  <url>\n    <loc>${esc(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}${
    changefreq ? `\n    <changefreq>${changefreq}</changefreq>` : ""
  }${priority ? `\n    <priority>${priority}</priority>` : ""}\n  </url>`;

export async function getServerSideProps({ res }) {
  let posts = [];
  let team = [];
  try {
    [posts, team] = await Promise.all([
      client.fetch(`*[_type == "post" && defined(slug.current) && defined(publishedAt)] | order(publishedAt desc){
        "slug": slug.current, publishedAt, _updatedAt, description, author->{ name }
      }`),
      client.fetch(`*[_type == "team" && defined(slug.current)]{ "slug": slug.current, _updatedAt }`),
    ]);
  } catch (e) {
    console.error("sitemap: Sanity fetch failed", e?.message);
  }

  const latestPost = posts[0]?._updatedAt || posts[0]?.publishedAt;
  const urls = STATIC_ROUTES.map((r) => ({
    loc: `${SITE_URL}${r.path}`,
    changefreq: r.changefreq,
    priority: r.priority,
    lastmod: r.path === "/mdblog" || r.path === "/" ? latestPost?.slice(0, 10) : undefined,
  }));

  posts.forEach((p) =>
    urls.push({
      loc: `${SITE_URL}/mdblog/${encodeURIComponent(p.slug)}`,
      lastmod: (p._updatedAt || p.publishedAt || "").slice(0, 10) || undefined,
      changefreq: "monthly",
      priority: "0.8",
    })
  );

  const writers = new Map();
  posts.forEach((p) =>
    writersFor(p).forEach((w) => {
      const d = (p._updatedAt || p.publishedAt || "").slice(0, 10);
      if (!writers.has(w.slug) || d > writers.get(w.slug)) writers.set(w.slug, d);
    })
  );
  writers.forEach((lastmod, slug) =>
    urls.push({ loc: `${SITE_URL}/mdblog/yazar/${encodeURIComponent(slug)}`, lastmod, changefreq: "monthly", priority: "0.5" })
  );

  team.forEach((m) =>
    urls.push({
      loc: `${SITE_URL}/hakkimizda/${encodeURIComponent(m.slug)}`,
      lastmod: (m._updatedAt || "").slice(0, 10) || undefined,
      changefreq: "yearly",
      priority: "0.4",
    })
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(urlTag)
    .join("\n")}\n</urlset>\n`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.write(xml);
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
