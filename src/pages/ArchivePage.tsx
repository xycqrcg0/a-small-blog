import { useMemo, useState } from "react";
import PostItem from "../components/PostItem";
import { useCategories, usePosts } from "../hooks/usePosts";
import s from "./pages.module.css";

type Props = {
  selectedDate: string | null;
  selectedTag: string | null;
  onSelectDate: (iso: string | null) => void;
  onSelectTag: (t: string | null) => void;
};

export default function ArchivePage({
  selectedDate,
  selectedTag,
  onSelectDate,
  onSelectTag,
}: Props) {
  const { data: cats } = useCategories();
  const [category, setCategory] = useState<string | null>(null);

  const query = useMemo(
    () => ({
      pageSize: 100,
      ...(category ? { category } : {}),
      ...(selectedTag ? { tag: selectedTag } : {}),
    }),
    [category, selectedTag]
  );
  const { data, loading, error } = usePosts(query);

  const filtered = useMemo(() => {
    const items = data?.items ?? [];
    return selectedDate ? items.filter((p) => p.date === selectedDate) : items;
  }, [data, selectedDate]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    for (const p of filtered) {
      const year = p.date.slice(0, 4);
      (groups[year] ??= []).push(p);
    }
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const hasFilter = category !== null || selectedTag !== null || selectedDate !== null;
  const categories = cats ?? [];
  const totalAll = data?.total ?? 0;

  return (
    <section>
      <header className={s.pageHeader}>
        <div>
          <h2 className={s.pageTitle}>文章归档</h2>
          <p className={s.pageLead}>共 {totalAll} 篇文章，按年份归档。</p>
        </div>
        {hasFilter && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setCategory(null);
              onSelectTag(null);
              onSelectDate(null);
            }}
          >
            清除筛选
          </button>
        )}
      </header>

      <div className={s.chipGroup}>
        <span className={s.label}>分类：</span>
        <button
          type="button"
          className={`${s.chipBtn} ${category === null ? s.chipActive : ""}`}
          onClick={() => setCategory(null)}
        >
          全部
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`${s.chipBtn} ${category === c.name ? s.chipActive : ""}`}
            onClick={() => setCategory(c.name)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading && <div className={s.empty}>加载中…</div>}
      {error && <div className={s.empty} style={{ color: "var(--red-2)" }}>接口错误：{error.message}</div>}

      {!loading && !error && filtered.length === 0 && (
        <div className={s.empty}>
          <span className={`icon-archive ${s.icon}`} aria-hidden />
          <div>没有匹配的文章。</div>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: "grid", gap: 22 }}>
          {grouped.map(([year, items]) => (
            <div key={year}>
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 22,
                  color: "var(--red-1)",
                  margin: "0 0 12px",
                  fontWeight: 700,
                }}
              >
                {year}
              </h3>
              <div className={s.list}>
                {items.map((p, i) => (
                  <PostItem key={p.slug} post={p} index={i} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
