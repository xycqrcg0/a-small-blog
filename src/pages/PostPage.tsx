import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { usePost } from "../hooks/usePosts";
import { formatDate } from "../lib/format";
import { renderMarkdown } from "../lib/markdown";
import CommentSection from "../components/CommentSection";
import s from "./pages.module.css";

function readingMinutes(words?: number) {
  return Math.max(1, Math.round((words ?? 200) / 300));
}

export default function PostPage() {
  const { slug } = useParams();
  const { data: post, loading, error } = usePost(slug);

  const html = useMemo(() => (post ? renderMarkdown(post.content) : ""), [post]);

  if (loading) return <div className={s.empty}>加载中…</div>;

  if (error || !post) {
    return (
      <section className={s.detail}>
        <header className={s.pageHeader}>
          <div>
            <h2 className={s.pageTitle}>找不到这篇文章</h2>
            <p className={s.pageLead}>
              {error?.status === 404
                ? `这个 slug 不存在。`
                : error
                ? `接口错误：${error.message}`
                : "请求失败。"}
            </p>
          </div>
          <Link className="btn" to="/archive">去归档</Link>
        </header>
        <div className={s.empty}>请求路径：/post/{slug ?? ""}</div>
      </section>
    );
  }

  return (
    <article className={s.detail}>
      <header className={s.detailHeader}>
        <h1 className={s.detailTitle}>{post.title}</h1>
        <div className={s.detailMeta}>
          <span><span className={`icon-calendar ${s.metaIcon}`} aria-hidden />{formatDate(post.date)}</span>
          <span><span className={`icon-pencil ${s.metaIcon}`} aria-hidden />{post.wordCount ?? 0} 字</span>
          <span><span className={`icon-clock ${s.metaIcon}`} aria-hidden />{readingMinutes(post.wordCount)} 分钟</span>
          {post.category && (
            <span><span className={`icon-tag ${s.metaIcon}`} aria-hidden />{post.category}</span>
          )}
        </div>
      </header>

      <div className={s.prose} dangerouslySetInnerHTML={{ __html: html }} />

      <div className={s.backLinks}>
        <Link className="btn" to="/">← 首页</Link>
        <Link className="btn" to="/archive">归档</Link>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {post.tags.map((t) => (<span key={t} className="chip">#{t}</span>))}
        </div>
      </div>

      <CommentSection postId={post.id} />
    </article>
  );
}
