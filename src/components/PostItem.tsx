import { Link } from "react-router-dom";
import type { Post } from "../types/post";
import s from "./PostItem.module.css";
import { formatDate } from "../lib/format";

type Props = {
  post: Post;
  index?: number;
};

function readingMinutes(words?: number) {
  const w = words ?? 200;
  return Math.max(1, Math.round(w / 300));
}

export default function PostItem({ post, index = 0 }: Props) {
  const rightCover = index % 2 === 1;
  const cover = post.featuredImage ?? `https://picsum.photos/seed/${post.slug}/640/400`;
  return (
    <article className={`${s.item} ${rightCover ? s.rightCover : ""}`}>
      {!rightCover && (
        <Link to={`/post/${post.slug}`} className={s.coverLink} aria-hidden tabIndex={-1}>
          <img className={s.cover} src={cover} alt="" loading="lazy" />
        </Link>
      )}

      <div className={s.info}>
        <div className={s.meta}>
          <span>
            <span className={`icon-calendar ${s.metaIcon}`} aria-hidden />
            {formatDate(post.date)}
          </span>
          <span>
            <span className={`icon-pencil ${s.metaIcon}`} aria-hidden />
            {post.wordCount ?? 0} 字
          </span>
          <span>
            <span className={`icon-clock ${s.metaIcon}`} aria-hidden />
            {readingMinutes(post.wordCount)} 分钟
          </span>
          {post.category && (
            <span>
              <span className={`icon-tag ${s.metaIcon}`} aria-hidden />
              {post.category}
            </span>
          )}
          {typeof post._count?.comments === "number" && (
            <span>
              <span className={s.metaIcon} style={{ fontFamily: "inherit" }}>💬</span>
              {post._count.comments} 评论
            </span>
          )}
        </div>
        <h2 className={s.title}>
          <Link to={`/post/${post.slug}`}>{post.title}</Link>
        </h2>
        <p className={s.excerpt}>{post.excerpt}</p>
        <div className={s.tags}>
          {post.tags.map((t) => (
            <span key={t} className={s.tag}>#{t}</span>
          ))}
        </div>
      </div>

      {rightCover && (
        <Link to={`/post/${post.slug}`} className={s.coverLink} aria-hidden tabIndex={-1}>
          <img className={s.cover} src={cover} alt="" loading="lazy" />
        </Link>
      )}
    </article>
  );
}
