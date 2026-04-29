import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import s from "./admin.module.css";
import { api, ApiError } from "../../lib/api";
import type { Post } from "../../types/post";

export default function AdminDashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([
      api.listPosts({ pageSize: 100, published: true }),
      api.listPosts({ pageSize: 100, published: false }),
    ])
      .then(([pub, drafts]) => {
        if (cancelled) return;
        const all = [...pub.items, ...drafts.items].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        setPosts(all);
        setLoading(false);
      })
      .catch((e: ApiError) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [reloadTick]);

  async function togglePublish(p: Post) {
    try {
      await api.updatePost(p.id, { published: !p.published });
      setReloadTick((t) => t + 1);
    } catch (e) {
      alert(`切换失败：${(e as Error).message}`);
    }
  }

  async function remove(p: Post) {
    if (!confirm(`确认删除「${p.title}」？此操作不可撤销。`)) return;
    try {
      await api.deletePost(p.id);
      setReloadTick((t) => t + 1);
    } catch (e) {
      alert(`删除失败：${(e as Error).message}`);
    }
  }

  return (
    <div className={s.card}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 20 }}>文章管理</h2>
        <span style={{ marginLeft: 10, color: "var(--color-muted)", fontSize: 13 }}>
          共 {posts.length} 篇
        </span>
        <Link to="/admin/posts/new" className="btn primary" style={{ marginLeft: "auto" }}>
          + 新建文章
        </Link>
      </div>

      {loading && <div>加载中…</div>}
      {error && <div className={s.errMsg}>{error}</div>}

      {!loading && !error && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th style={{ width: 60 }}>ID</th>
                <th>标题 / Slug</th>
                <th style={{ width: 100 }}>分类</th>
                <th style={{ width: 110 }}>日期</th>
                <th style={{ width: 80 }}>浏览</th>
                <th style={{ width: 90 }}>状态</th>
                <th style={{ width: 200 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 30, textAlign: "center", color: "var(--color-muted)" }}>暂无文章</td></tr>
              ) : posts.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>
                    <Link to={`/admin/posts/${p.id}/edit`} style={{ color: "#222", fontWeight: 600 }}>
                      {p.title}
                    </Link>
                    <div style={{ color: "var(--color-muted)", fontSize: 12 }}>{p.slug}</div>
                  </td>
                  <td>{p.category ?? "—"}</td>
                  <td>{p.date}</td>
                  <td>{p.viewCount}</td>
                  <td>
                    <span className={`${s.badge} ${p.published ? s.published : s.draft}`}>
                      {p.published ? "已发布" : "草稿"}
                    </span>
                  </td>
                  <td className={s.rowActions}>
                    <Link className={s.linkBtn} to={`/admin/posts/${p.id}/edit`}>编辑</Link>
                    <button className={s.linkBtn} type="button" onClick={() => togglePublish(p)}>
                      {p.published ? "转草稿" : "发布"}
                    </button>
                    <Link className={s.linkBtn} to={`/post/${p.slug}`} target="_blank">查看</Link>
                    <button className={`${s.linkBtn} ${s.danger}`} type="button" onClick={() => remove(p)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
