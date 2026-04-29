import { useEffect, useMemo, useState } from "react";
import s from "./admin.module.css";
import { api, ApiError } from "../../lib/api";
import type { Comment, Post } from "../../types/post";

type Filter = "all" | "approved" | "pending";

export default function AdminComments() {
  const [filter, setFilter] = useState<Filter>("all");
  const [postId, setPostId] = useState<number | "">("");
  const [postsMap, setPostsMap] = useState<Map<number, Post>>(new Map());
  const [items, setItems] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.listPosts({ pageSize: 200, published: true }),
      api.listPosts({ pageSize: 200, published: false }),
    ]).then(([a, b]) => {
      if (cancelled) return;
      const m = new Map<number, Post>();
      for (const p of [...a.items, ...b.items]) m.set(p.id, p);
      setPostsMap(m);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const query: { postId?: number; approved?: boolean; pageSize: number } = { pageSize: 200 };
    if (filter === "approved") query.approved = true;
    if (filter === "pending")  query.approved = false;
    if (typeof postId === "number") query.postId = postId;
    api.listComments(query)
      .then((d) => {
        if (cancelled) return;
        setItems(d.items);
        setTotal(d.total);
        setLoading(false);
      })
      .catch((e: ApiError) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [filter, postId, tick]);

  async function toggle(c: Comment) {
    try {
      await api.approveComment(c.id, !c.approved);
      setTick((t) => t + 1);
    } catch (e) {
      alert(`操作失败：${(e as Error).message}`);
    }
  }

  async function remove(c: Comment) {
    if (!confirm(`确认删除来自「${c.author}」的评论？此操作不可撤销。`)) return;
    try {
      await api.deleteComment(c.id);
      setTick((t) => t + 1);
    } catch (e) {
      alert(`删除失败：${(e as Error).message}`);
    }
  }

  const postOptions = useMemo(
    () => Array.from(postsMap.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [postsMap]
  );

  return (
    <div className={s.card}>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 20 }}>评论审核</h2>
        <span style={{ color: "var(--color-muted)", fontSize: 13 }}>共 {total} 条</span>

        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            style={{ padding: "6px 10px", border: "1px solid var(--color-border)", borderRadius: 8, fontFamily: "inherit", fontSize: 13 }}
          >
            <option value="all">全部状态</option>
            <option value="approved">已通过</option>
            <option value="pending">待审核</option>
          </select>
          <select
            value={postId === "" ? "" : String(postId)}
            onChange={(e) => setPostId(e.target.value === "" ? "" : Number(e.target.value))}
            style={{ padding: "6px 10px", border: "1px solid var(--color-border)", borderRadius: 8, fontFamily: "inherit", fontSize: 13, minWidth: 200 }}
          >
            <option value="">全部文章</option>
            {postOptions.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div>加载中…</div>}
      {error && <div className={s.errMsg}>{error}</div>}

      {!loading && !error && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th style={{ width: 60 }}>ID</th>
                <th style={{ width: 120 }}>作者</th>
                <th>内容</th>
                <th style={{ width: 200 }}>所属文章</th>
                <th style={{ width: 150 }}>时间</th>
                <th style={{ width: 80 }}>状态</th>
                <th style={{ width: 160 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 30, textAlign: "center", color: "var(--color-muted)" }}>暂无评论</td></tr>
              ) : items.map((c) => {
                const post = postsMap.get(c.postId);
                return (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.author}</div>
                      {c.email && <div style={{ color: "var(--color-muted)", fontSize: 12 }}>{c.email}</div>}
                      {c.parentId && <div style={{ color: "var(--color-muted)", fontSize: 11 }}>↳ 回复 #{c.parentId}</div>}
                    </td>
                    <td style={{ maxWidth: 360, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{c.content}</td>
                    <td>
                      {post
                        ? <a href={`/post/${post.slug}`} target="_blank" rel="noreferrer" style={{ color: "var(--red-1)" }}>{post.title}</a>
                        : <span style={{ color: "var(--color-muted)" }}>#{c.postId}</span>
                      }
                    </td>
                    <td style={{ fontSize: 12, color: "var(--color-muted)" }}>{new Date(c.createdAt).toLocaleString()}</td>
                    <td>
                      <span className={`${s.badge} ${c.approved ? s.published : s.draft}`}>
                        {c.approved ? "已通过" : "待审核"}
                      </span>
                    </td>
                    <td className={s.rowActions}>
                      <button className={s.linkBtn} type="button" onClick={() => toggle(c)}>
                        {c.approved ? "撤下" : "通过"}
                      </button>
                      <button className={`${s.linkBtn} ${s.danger}`} type="button" onClick={() => remove(c)}>
                        删除
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
