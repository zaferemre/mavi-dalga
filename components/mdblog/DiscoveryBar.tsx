"use client";

import React from "react";
import { Btn } from "../shed/ui";
import { upTR } from "../shed/nav";
import { PiSortAscendingBold, PiSortDescendingBold } from "react-icons/pi";
import s from "./MDBlog.module.css";

export default function DiscoveryBar({
  query,
  setQuery,
  sort,
  setSort,
  categories,
  selectedCategory,
  setSelectedCategory,
  tags,
  selectedTags,
  setSelectedTags,
  total,
  loading,
  searching,
  filtered,
  onReset,
}: {
  total?: number | null;
  loading?: boolean;
  searching?: boolean;
  filtered?: boolean;
  onReset?: () => void;
  query: string;
  setQuery: (v: string) => void;
  sort: "new" | "old";
  setSort: (v: "new" | "old") => void;
  categories: string[];
  selectedCategory: string;
  setSelectedCategory: (v: string) => void;
  tags: string[];
  selectedTags: string[];
  setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  return (
    <div className="md-gutters">
      <div className={`md-grid ${s.bar}`} style={{ paddingLeft: 0, paddingRight: 0 }}>
        {/* Search */}
        <div className={`f-input ${s.barSearch}`}>
          <label className={`f-input__label ${s.mHide}`} htmlFor="mdblog-search">
            Ara — başlık, yazar, içerik
          </label>
          <div className={s.searchWrap}>
            <input
              id="mdblog-search"
              type="search"
              className="f-input__el"
              placeholder="Yazılarda ara: başlık, yazar, içerik…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setQuery("")}
              autoComplete="off"
              enterKeyHint="search"
            />
            {query ? (
              <button type="button" className={`${s.searchClear} t-pill-s`} onClick={() => setQuery("")}>
                TEMİZLE
              </button>
            ) : null}
          </div>
        </div>

        {/* Sort */}
        <div className={s.barSort} role="group" aria-label="Sırala">
          <span className="f-input__label">Sırala</span>
          <div className={s.chips} style={{ margin: 0, padding: 0 }}>
            <Btn small filled={sort === "new"} pressed={sort === "new"} onClick={() => setSort("new")}>
              En Yeni
            </Btn>
            <Btn small filled={sort === "old"} pressed={sort === "old"} onClick={() => setSort("old")}>
              En Eski
            </Btn>
          </div>
        </div>

        {/* Categories */}
        <div className={s.barRow} role="group" aria-label="Kategoriler">
          <span className={`f-input__label ${s.mHide}`}>Kategoriler</span>
          <div className={s.chips}>
            {/* phones: sort lives in the same swipeable row as the categories */}
            <Btn
              small
              className={s.sortChip}
              onClick={() => setSort(sort === "new" ? "old" : "new")}
              ariaLabel={`Sıralama: ${sort === "new" ? "en yeni" : "en eski"}. Değiştirmek için dokun.`}
            >
              {sort === "new" ? "En Yeni" : "En Eski"}
              {sort === "new" ? <PiSortDescendingBold aria-hidden /> : <PiSortAscendingBold aria-hidden />}
            </Btn>
            <span className={s.chipSep} aria-hidden />
            {["Hepsi", ...categories].map((cat) => (
              <Btn
                key={cat}
                small
                filled={selectedCategory === cat}
                pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {upTR(cat)}
              </Btn>
            ))}
          </div>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className={s.barRow} role="group" aria-label="Etiketler">
            <span className="f-input__label">Etiketler</span>
            <div className={s.chips}>
              {tags.map((t) => {
                const active = selectedTags.includes(t);
                return (
                  <Btn
                    key={t}
                    small
                    filled={active}
                    pressed={active}
                    onClick={() =>
                      setSelectedTags((prev) =>
                        active ? prev.filter((x) => x !== t) : [...prev, t]
                      )
                    }
                  >
                    #{upTR(t)}
                  </Btn>
                );
              })}
            </div>
          </div>
        )}

        {/* result count */}
        <div className={s.barResult}>
          <p className="t-pill-m" role="status" aria-live="polite">
            {loading
              ? "ARANIYOR…"
              : total != null
                ? `${total} YAZI${searching ? " · EN İLGİLİLER ÖNCE" : ""}`
                : "\u00a0"}
          </p>
          {filtered && onReset ? (
            <Btn small onClick={onReset}>
              Filtreleri temizle
            </Btn>
          ) : null}
        </div>
      </div>
    </div>
  );
}
