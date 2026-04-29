import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import s from "./admin.module.css";
import { api, ApiError, type PostInput } from "../../lib/api";
import { useCategories } from "../../hooks/usePosts";
import { renderMarkdown } from "../../lib/markdown";

type Mode = "create" | "edit";

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-_.]/g, "")
    .slice(0, 60);
}

function countWords(md: string): number {
  return md.replace(/[\s\W]+/g, " ").trim().split(/\s+/).filter(Boolean).length;
}

type ToolbarAction = {
  label: string;
  title: string;
  apply: (selected: string) => { text: string; cursorOffset?: number; wrapEmpty?: string };
  render?: () => React.ReactNode;
};

const actions: ToolbarAction[] = [
  {
    label: "B",
    title: "加粗 (Ctrl+B)",
    apply: (sel) => ({ text: `**${sel || "加粗文字"}**`, wrapEmpty: "加粗文字" }),
    render: () => <strong>B</strong>,
  },
  {
    label: "I",
    title: "斜体 (Ctrl+I)",
    apply: (sel) => ({ text: `*${sel || "斜体文字"}*`, wrapEmpty: "斜体文字" }),
    render: () => <em>I</em>,
  },
  {
    label: "H1",
    title: "一级标题",
    apply: (sel) => ({ text: `# ${sel || "标题 1"}`, wrapEmpty: "标题 1" }),
  },
  {
    label: "H2",
    title: "二级标题",
    apply: (sel) => ({ text: `## ${sel || "标题 2"}`, wrapEmpty: "标题 2" }),
  },
  {
    label: "H3",
    title: "三级标题",
    apply: (sel) => ({ text: `### ${sel || "标题 3"}`, wrapEmpty: "标题 3" }),
  },
  {
    label: "🔗",
    title: "插入链接",
    apply: (sel) => ({ text: `[${sel || "链接文字"}](https://)`, wrapEmpty: "链接文字" }),
  },
  {
    label: "🖼",
    title: "插入图片",
    apply: (sel) => ({ text: `![${sel || "图片描述"}](https://)`, wrapEmpty: "图片描述" }),
  },
  {
    label: "</>",
    title: "代码块",
    apply: (sel) => ({
      text: `\n\`\`\`\n${sel || "// code"}\n\`\`\`\n`,
      wrapEmpty: "// code",
    }),
  },
];

export default function AdminPostEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const mode: Mode = id ? "edit" : "create";

  const { data: cats } = useCategories();
  const categories = cats ?? [];

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [content, setContent] = useState("");

  const [loading, setLoading] = useState<boolean>(mode === "edit");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (mode !== "edit" || !id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.listPosts({ pageSize: 200 })
      .then((pub) => api.listPosts({ pageSize: 200, published: false }).then((dr) => [...pub.items, ...dr.items]))
      .then((all) => {
        if (cancelled) return;
        const found = all.find((p) => String(p.id) === String(id));
        if (!found) {
          setError(`找不到 id=${id} 的文章`);
          setLoading(false);
          return;
        }
        setTitle(found.title);
        setSlug(found.slug);
        setSlugTouched(true);
        setExcerpt(found.excerpt ?? "");
        setFeaturedImage(found.featuredImage ?? "");
        setTagsRaw(found.tags.join(", "));
        setCategoryId(found.categoryId ?? "");
        setContent(found.content);
        setLoading(false);
      })
      .catch((e: ApiError) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id, mode]);

  useEffect(() => {
    if (slugTouched || mode === "edit") return;
    setSlug(slugify(title));
  }, [title, slugTouched, mode]);

  const previewHtml = useMemo(() => renderMarkdown(content), [content]);

  function applyToolbar(action: ToolbarAction) {
    const ta = editorRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = content.slice(0, start);
    const selected = content.slice(start, end);
    const after = content.slice(end);
    const result = action.apply(selected);
    const next = `${before}${result.text}${after}`;
    setContent(next);
    requestAnimationFrame(() => {
      const ta2 = editorRef.current;
      if (!ta2) return;
      ta2.focus();
      const newCursor = before.length + result.text.length;
      ta2.setSelectionRange(newCursor, newCursor);
    });
  }

  function onEditorKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && (e.key === "b" || e.key === "B")) {
      e.preventDefault();
      applyToolbar(actions[0]);
    } else if ((e.ctrlKey || e.metaKey) && (e.key === "i" || e.key === "I")) {
      e.preventDefault();
      applyToolbar(actions[1]);
    }
  }

  function buildPayload(published: boolean): PostInput {
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    return {
      slug: slug.trim(),
      title: title.trim(),
      content,
      excerpt: excerpt.trim() || undefined,
      featuredImage: featuredImage.trim() || undefined,
      tags,
      categoryId: typeof categoryId === "number" ? categoryId : undefined,
      published,
      wordCount: countWords(content),
    };
  }

  function validate(payload: PostInput): string | null {
    if (!payload.title) return "标题不能为空";
    if (!payload.slug) return "slug 不能为空";
    if (!/^[a-z0-9\-_.]+$/i.test(payload.slug)) return "slug 只能包含 a-z 0-9 - _ .";
    if (!payload.content) return "正文不能为空";
    return null;
  }

  async function save(published: boolean) {
    setError(null);
    setInfo(null);
    const payload = buildPayload(published);
    const v = validate(payload);
    if (v) { setError(v); return; }
    setSubmitting(true);
    try {
      if (mode === "create") {
        const created = await api.createPost(payload);
        setInfo(published ? "已发布" : "已存为草稿");
        navigate(`/admin/posts/${created.id}/edit`, { replace: true });
      } else {
        await api.updatePost(Number(id), payload);
        setInfo(published ? "已更新并发布" : "已存为草稿");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className={s.card}>加载中…</div>;

  return (
    <form
      className={s.card}
      onSubmit={(e) => { e.preventDefault(); save(true); }}
    >
      <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: 20 }}>
          {mode === "create" ? "新建文章" : `编辑文章 #${id}`}
        </h2>
      </div>

      <div className={s.formGrid}>
        <div className={s.field}>
          <label htmlFor="title">标题</label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="文章标题"
            required
          />
        </div>
        <div className={s.field}>
          <label htmlFor="slug">Slug（URL 标识）</label>
          <input
            id="slug"
            value={slug}
            onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
            placeholder="hello-world"
            required
          />
        </div>
      </div>

      <div className={s.formGrid}>
        <div className={s.field}>
          <label htmlFor="cat">分类</label>
          <select
            id="cat"
            value={categoryId === "" ? "" : String(categoryId)}
            onChange={(e) => {
              const v = e.target.value;
              setCategoryId(v === "" ? "" : Number(v));
            }}
          >
            <option value="">— 未分类 —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className={s.field}>
          <label htmlFor="tags">标签（用逗号分隔，多个标签）</label>
          <input
            id="tags"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="例如: react, css, notes"
          />
        </div>
      </div>

      <div className={s.field}>
        <label htmlFor="excerpt">摘要（可选）</label>
        <textarea
          id="excerpt"
          rows={2}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="一句话简介，列表页会显示"
        />
      </div>

      <div className={s.field}>
        <label htmlFor="cover">封面图 URL（可选）</label>
        <input
          id="cover"
          value={featuredImage}
          onChange={(e) => setFeaturedImage(e.target.value)}
          placeholder="https://picsum.photos/seed/xxx/640/400"
        />
      </div>

      <label style={{ fontSize: 13, color: "var(--color-muted)", marginBottom: 6, display: "block" }}>
        正文（Markdown，左侧编辑，右侧实时预览）
      </label>

      <div className={s.toolbar}>
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            className={s.toolBtn}
            title={a.title}
            onClick={() => applyToolbar(a)}
          >
            {a.render ? a.render() : a.label}
          </button>
        ))}
      </div>

      <div className={s.splitPane}>
        <textarea
          ref={editorRef}
          className={s.editor}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={onEditorKey}
          placeholder="# 写点什么吧&#10;&#10;支持 **加粗**、*斜体*、[链接](url)、`code`、代码块..."
          required
        />
        <div
          className={s.preview}
          dangerouslySetInnerHTML={{ __html: previewHtml || "<p style='color:#aaa'>预览将在这里显示…</p>" }}
        />
      </div>

      {error && <div className={s.errMsg}>{error}</div>}
      {info && <div className={s.errMsg} style={{ background: "#e8fff0", color: "#185c2a" }}>{info}</div>}

      <div className={s.actionRow}>
        <button type="button" className="btn" onClick={() => save(false)} disabled={submitting}>
          保存为草稿
        </button>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? "提交中…" : "发布"}
        </button>
        <button type="button" className="btn" onClick={() => navigate("/admin")}>
          取消
        </button>
      </div>
    </form>
  );
}
