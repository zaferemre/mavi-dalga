"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { client } from "../../sanity/lib/client";
import { BODY_PREVIEW_BY_SLUG } from "../../sanity/lib/queries";
import DiscoveryBar from "./DiscoveryBar";
import PostCard from "./PostCard";
import PreviewModal from "./PreviewModal";
import ShareStudio, { type ShareTarget } from "../share/ShareStudio";
import { writerNames, writersFor } from "../shed/format";
import Reveal from "../shed/Reveal";
import { Btn, TitlePill } from "../shed/ui";
import { upTR } from "../shed/nav";
import s from "./MDBlog.module.css";

/* ====== Types & constants ====== */
export type Post = {
  _id: string;
  title?: string;
  slug?: { current?: string };
  publishedAt?: string;
  description?: string;
  mainImage?: { asset?: { url?: string }; alt?: string };
  author?: { name?: string; slug?: string; image?: { asset?: { url?: string } } };
  categories?: { title: string }[];
  tags?: string[];
  language?: string;
};

const PAGE_SIZE = 24;

/* ====== Helpers ====== */
const clampBodyPreview = (text: string) => {
  if (!text) return "";
  const trimmed = text.trim();
  return trimmed.length > 600 ? trimmed.slice(0, 600) + "…" : trimmed;
};

const monthTR = (d: Date) =>
  d.toLocaleDateString("tr-TR", { year: "numeric", month: "long" });

const PROJECTION = `{
  _id,
  title,
  slug,
  publishedAt,
  description,
  mainImage{ asset->{ url }, alt },
  author->{ name, "slug": slug.current, image{ asset->{ url } } },
  language,
  categories[]->{ title },
  tags
}`;

/** "mucidi kadın" -> ["mucidi*", "kadın*"] (prefix match on every word) */
const searchTerms = (q: string) =>
  q
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[*"\\]/g, ""))
    .filter((w) => w.length > 0)
    .slice(0, 8)
    .map((w) => `${w}*`);

type Filters = { category: string; tags: string[]; q: string; sort: "new" | "old" };

/**
 * One query returns a page of posts plus the total count.
 * - search looks at title, description, author and the body text, title hits rank first
 * - offset paging with an _id tie-breaker never skips posts that share a timestamp
 */
function buildQuery(f: Filters, start: number) {
  const terms = searchTerms(f.q);
  const conds = [`_type == "post" && defined(publishedAt)`];
  if (f.category !== "Hepsi") conds.push(`$cat in categories[]->title`);
  if (f.tags.length) conds.push(`count(tags[@ in $tags]) > 0`);
  if (terms.length) conds.push(`[title, description, author->name, pt::text(body)] match $terms`);
  const filter = conds.join(" && ");
  const dir = f.sort === "new" ? "desc" : "asc";
  const ordered = terms.length
    ? `*[${filter}] | score(boost(title match $terms, 5), boost(description match $terms, 3), pt::text(body) match $terms) | order(_score desc, publishedAt ${dir}, _id ${dir})`
    : `*[${filter}] | order(publishedAt ${dir}, _id ${dir})`;
  const query = `{ "items": ${ordered}[${start}...${start + PAGE_SIZE}]${PROJECTION}, "total": count(*[${filter}]) }`;
  const params: Record<string, any> = {};
  if (f.category !== "Hepsi") params.cat = f.category;
  if (f.tags.length) params.tags = f.tags;
  if (terms.length) params.terms = terms;
  return { query, params };
}

/* ====== Component ====== */
export default function MDBlogView({
  posts: initialPosts = [] as Post[],
  total: initialTotal = null,
}: {
  posts?: Post[];
  total?: number | null;
}) {
  // data + paging
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [total, setTotal] = useState<number | null>(initialTotal);
  const [hasMore, setHasMore] = useState(
    initialTotal != null ? initialPosts.length < initialTotal : initialPosts.length === PAGE_SIZE
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  // every new filter/search bumps the generation; late responses from older ones are dropped
  const generation = useRef(0);
  const [retry, setRetry] = useState(0);
  const firstRun = useRef(true);

  // filters/search/sort
  const [selectedCategory, setSelectedCategory] = useState<string>("Hepsi");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sort, setSort] = useState<"new" | "old">("new");
  const [query, setQuery] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");

  // preview
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Post | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);
  const [bodyPreview, setBodyPreview] = useState("");
  const [loadingBody, setLoadingBody] = useState(false);
  const [bodyError, setBodyError] = useState("");

  // share
  const [shareOpen, setShareOpen] = useState(false);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  // when share is opened from the preview, return to it on close
  const returnToPreview = useRef(false);

  // --- Categories: fetch ALL from Sanity so they’re always visible ---
  const [allCategories, setAllCategories] = useState<string[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const catTitles: string[] = await client.fetch(
          `array::unique(*[_type == "category" && defined(title)].title)`
        );
        setAllCategories((catTitles || []).filter(Boolean));
      } catch {
        // ignore; we’ll fall back to categoriesFromPosts
      }
    })();
  }, []);

  // derive categories/tags from loaded posts
  const categoriesFromPosts = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) =>
      p.categories?.forEach((c) => c?.title && set.add(c.title))
    );
    return Array.from(set);
  }, [posts]);

  // final categories to show: all from Sanity (preferred), else from posts
  const categories = useMemo(
    () => (allCategories.length ? allCategories : categoriesFromPosts),
    [allCategories, categoriesFromPosts]
  );

  const [allTags, setAllTags] = useState<string[]>([]);
  useEffect(() => {
    client
      .fetch<string[]>(`array::unique(*[_type == "post" && defined(tags)].tags[])`)
      .then((t) => setAllTags((t || []).filter(Boolean).sort((a, b) => a.localeCompare(b, "tr"))))
      .catch(() => {});
  }, []);
  const tags = allTags;

  // debounce search
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  // infinite scroll sentinel
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!sentinelRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        const [e] = entries;
        if (e.isIntersecting && hasMore && !loadingMore) {
          void fetchMore();
        }
      },
      { rootMargin: "160px" }
    );
    io.observe(sentinelRef.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loadingMore, posts.length]);

  const filters: Filters = { category: selectedCategory, tags: selectedTags, q: debouncedQ, sort };

  // next page (infinite scroll)
  const fetchMore = async () => {
    const gen = generation.current;
    setLoadingMore(true);
    try {
      const { query, params } = buildQuery(filters, posts.length);
      const res: { items: Post[]; total: number } = await client.fetch(query, params);
      if (gen !== generation.current) return; // filters changed meanwhile
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p._id));
        return [...prev, ...(res.items || []).filter((p) => !seen.has(p._id))];
      });
      setTotal(res.total);
      setHasMore(posts.length + (res.items?.length || 0) < res.total);
      setLoadError(false);
    } catch (e) {
      console.error("fetchMore error", e);
      if (gen === generation.current) {
        setHasMore(false);
        setLoadError(true);
      }
    } finally {
      if (gen === generation.current) setLoadingMore(false);
    }
  };

  // first page whenever filters/search/sort change
  useEffect(() => {
    const isDefault =
      selectedCategory === "Hepsi" && selectedTags.length === 0 && !debouncedQ && sort === "new";
    // the server already rendered the default first page: don't fetch it again on load
    if (firstRun.current) {
      firstRun.current = false;
      if (isDefault && initialPosts.length) return;
    }
    const gen = ++generation.current;
    setLoadingMore(true);
    setLoadError(false);
    (async () => {
      try {
        const { query, params } = buildQuery(filters, 0);
        const res: { items: Post[]; total: number } = await client.fetch(query, params);
        if (gen !== generation.current) return;
        setPosts(res.items || []);
        setTotal(res.total);
        setHasMore((res.items?.length || 0) < res.total);
      } catch (e) {
        console.error("reset fetch error", e);
        if (gen === generation.current) {
          setPosts([]);
          setHasMore(false);
          setLoadError(true);
        }
      } finally {
        if (gen === generation.current) setLoadingMore(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, selectedTags.join(","), debouncedQ, sort, retry]);

  // preview helpers
  const fetchBodyPreview = async (slug: string) => {
    try {
      setLoadingBody(true);
      setBodyError("");
      const data = await client.fetch(BODY_PREVIEW_BY_SLUG, { slug });
      const text = clampBodyPreview(data?.bodyText || "");
      setBodyPreview(text);
    } catch (err) {
      setBodyError("Gövde yüklenemedi.");
      setBodyPreview("");
    } finally {
      setLoadingBody(false);
    }
  };

  const openPreview = (post: Post) => {
    const slug = post?.slug?.current || null;
    setSelected(post);
    setSelectedSlug(slug);
    setSelectedImg(post?.mainImage?.asset?.url || "/logoBig.webp");
    setBodyPreview("");
    setBodyError("");
    setOpen(true);
    if (slug) void fetchBodyPreview(slug);
    // scroll lock is handled by the shed Modal
  };

  const closePreview = () => {
    // keep `selected` until the next open so the modal can animate out
    setOpen(false);
    setSelectedSlug(null);
    setLoadingBody(false);
  };

  // share helpers
  const openShare = (post?: Post | null) => {
    const p = post ?? selected;
    if (!p?.slug?.current) return;
    setShareTarget({
      title: p.title || "Başlıksız Yazı",
      slug: p.slug.current,
      description: p.description,
      image: p.mainImage?.asset?.url || null,
      categories: (p.categories || []).map((c) => c?.title).filter(Boolean) as string[],
      publishedAt: p.publishedAt,
      language: p.language,
      writers: writersFor(p).length ? writerNames(writersFor(p)) : "",
    });
    // one shed modal at a time: the preview leaves upwards, share slides in
    returnToPreview.current = open;
    if (open) setOpen(false);
    setShareOpen(true);
  };

  const closeShare = () => {
    // keep shareTarget so the modal can animate out
    setShareOpen(false);
    if (returnToPreview.current && selected) setOpen(true);
    returnToPreview.current = false;
  };

  const resetFilters = () => {
    setSelectedCategory("Hepsi");
    setSelectedTags([]);
    setQuery("");
    setDebouncedQ("");
    setSort("new");
  };
  const filtered =
    selectedCategory !== "Hepsi" || selectedTags.length > 0 || !!debouncedQ || sort !== "new";

  // month divider helper
  const monthOf = (p?: Post) =>
    p?.publishedAt ? monthTR(new Date(p.publishedAt)) : "";


  return (
    <div className={s.listWrap}>
      <DiscoveryBar
        query={query}
        setQuery={setQuery}
        sort={sort}
        setSort={setSort}
        categories={categories}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        tags={tags}
        selectedTags={selectedTags}
        setSelectedTags={setSelectedTags}
        total={total}
        loading={loadingMore}
        searching={!!debouncedQ}
        filtered={filtered}
        onReset={resetFilters}
      />

      {/* Grid with month dividers */}
      <div className={`md-grid ${s.list}`}>
        {posts.length === 0 ? (
          loadingMore ? null : (
            <div className={s.status}>
              <p className="t-p3">
                {loadError
                  ? "Yazılar şu an yüklenemedi."
                  : debouncedQ
                    ? `“${debouncedQ}” için sonuç bulunamadı.`
                    : "İçerik bulunamadı."}
              </p>
              <div style={{ marginTop: "1.25em" }}>
                {loadError ? (
                  <Btn small onClick={() => setRetry((r) => r + 1)}>Tekrar dene</Btn>
                ) : (
                  <Btn small onClick={resetFilters}>
                    Filtreleri Temizle
                  </Btn>
                )}
              </div>
            </div>
          )
        ) : (
          posts.map((post, i) => {
            const prev = posts[i - 1];
            const thisMonth = monthOf(post);
            const prevMonth = monthOf(prev);
            const showDivider = !debouncedQ && !!thisMonth && thisMonth !== prevMonth;
            const delay = (i % 3) * 0.08;

            // Month divider: a hairline runs across the top of every cell
            // (a continuous timeline), the first post of a month carries the
            // month pill. Keeps the 3-up grid dense when months are short.
            return (
              <Reveal key={post._id} className={s.cell} threshold={0.1}>
                <MonthDivider label={showDivider ? thisMonth : ""} delay={delay} />
                <PostCard
                  post={post}
                  onOpen={openPreview}
                  className="anim-line"
                  style={{ transitionDelay: `${delay + 0.05}s` }}
                />
              </Reveal>
            );
          })
        )}

        {loadingMore && (
          <p className={`t-pill-m ${s.status}`} style={{ opacity: 0.6 }}>
            YÜKLENİYOR…
          </p>
        )}
      </div>

      {/* infinite scroll sentinel */}
      <div ref={sentinelRef} className={s.sentinel} aria-hidden />

      {/* preview (shed modal) */}
      <PreviewModal
        open={open}
        selected={selected}
        selectedImg={selectedImg}
        loadingBody={loadingBody}
        bodyError={bodyError}
        bodyPreview={bodyPreview}
        onClose={closePreview}
        onShare={() => openShare(selected)}
      />

      {/* share studio */}
      <ShareStudio open={shareOpen} target={shareTarget} onClose={closeShare} />
    </div>
  );
}

function MonthDivider({ label, delay = 0 }: { label: string; delay?: number }) {
  return (
    <div className={s.divider} role={label ? "separator" : undefined} aria-label={label || undefined}>
      {label ? (
        <TitlePill size="m" className="anim-line" style={{ transitionDelay: `${delay}s` }}>
          {upTR(label)}
        </TitlePill>
      ) : null}
      <span className={s.dividerRule} style={{ transitionDelay: `${delay}s` }} aria-hidden />
    </div>
  );
}
