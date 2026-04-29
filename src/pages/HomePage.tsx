import { useMemo } from "react";
import PostItem from "../components/PostItem";
import { usePosts } from "../hooks/usePosts";
import s from "./pages.module.css";

type Props = {
  selectedDate: string | null;
  selectedTag: string | null;
  onClearDate: () => void;
  onClearTag: () => void;
};

export default function HomePage({
  selectedDate,
  selectedTag,
  onClearDate,
  onClearTag,
}: Props) {
  const query = useMemo(
    () => ({
      pageSize: 50,
      ...(selectedTag ? { tag: selectedTag } : {}),
    }),
    [selectedTag]
  );
  const { data, loading, error } = usePosts(query);

  const items = useMemo(() => {
    const all = data?.items ?? [];
    return selectedDate ? all.filter((p) => p.date === selectedDate) : all;
  }, [data, selectedDate]);

  const hasFilter = selectedDate !== null || selectedTag !== null;

  return (
    <section>
      <header className={s.pageHeader}>
        <div>
          <h2 className={s.pageTitle}>最新文章</h2>
          <p className={s.pageLead}>记录一些日常、设计与代码片段。</p>
        </div>
      </header>

      {hasFilter && (
        <div className={s.filterBar}>
          {selectedDate && (
            <span className="chip">
              日期：{selectedDate}
              <button
                type="button"
                onClick={onClearDate}
                style={{ marginLeft: 6, background: "none", border: 0, cursor: "pointer", color: "inherit" }}
                aria-label="清除日期筛选"
              >×</button>
            </span>
          )}
          {selectedTag && (
            <span className="chip">
              标签：#{selectedTag}
              <button
                type="button"
                onClick={onClearTag}
                style={{ marginLeft: 6, background: "none", border: 0, cursor: "pointer", color: "inherit" }}
                aria-label="清除标签筛选"
              >×</button>
            </span>
          )}
          <span className="chip">结果 {items.length}</span>
        </div>
      )}

      {loading && <div className={s.empty}>加载中…</div>}
      {error && (
        <div className={s.empty} style={{ color: "var(--red-2)" }}>
          接口错误：{error.message}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className={s.empty}>
          <span className={`icon-pencil ${s.icon}`} aria-hidden />
          <div>当前条件下没有文章。</div>
        </div>
      )}
      {!loading && !error && items.length > 0 && (
        <div className={s.list}>
          {items.map((p, i) => (
            <PostItem key={p.slug} post={p} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
