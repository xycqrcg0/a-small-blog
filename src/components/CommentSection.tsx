import { useMemo, useState, type FormEvent } from "react";
import { api, ApiError } from "../lib/api";
import type { Comment } from "../types/post";
import { useComments } from "../hooks/usePosts";
import s from "./CommentSection.module.css";

type Props = {
  postId: number;
};

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${day} ${hh}:${mm}`;
  } catch {
    return iso;
  }
}

type FormState = {
  author: string;
  email: string;
  content: string;
  _gotcha: string;
};

const emptyForm: FormState = { author: "", email: "", content: "", _gotcha: "" };

export default function CommentSection({ postId }: Props) {
  const { data, loading, error, reload } = useComments({ postId, pageSize: 100 });
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [replyForm, setReplyForm] = useState<FormState>(emptyForm);
  const [info, setInfo] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const rootComments = useMemo(() => {
    if (!data) return [];
    return data.items.filter((c) => c.parentId === null);
  }, [data]);

  const totalVisible = useMemo(() => {
    let n = 0;
    for (const c of rootComments) n += 1 + (c.replies?.length ?? 0);
    return n;
  }, [rootComments]);

  async function submit(e: FormEvent, state: FormState, parentId?: number) {
    e.preventDefault();
    setSubmitError(null);
    setInfo(null);
    if (!state.author.trim() || !state.content.trim()) {
      setSubmitError("昵称和内容不能为空");
      return;
    }
    setSubmitting(true);
    try {
      await api.createComment({
        postId,
        author: state.author.trim(),
        email: state.email.trim() || undefined,
        content: state.content.trim(),
        parentId,
        _gotcha: state._gotcha,
      });
      setInfo("评论已提交");
      if (parentId) {
        setReplyForm(emptyForm);
        setReplyTo(null);
      } else {
        setForm(emptyForm);
      }
      reload();
    } catch (err) {
      const e = err as ApiError;
      setSubmitError(e.message || "提交失败");
    } finally {
      setSubmitting(false);
    }
  }

  function renderForm(
    state: FormState,
    setter: (f: FormState) => void,
    isReply: boolean,
    parentId?: number
  ) {
    return (
      <form
        className={isReply ? s.replyForm : s.form}
        onSubmit={(e) => submit(e, state, parentId)}
      >
        <div className={s.formGrid}>
          <div className={s.formRow}>
            <label>昵称 *</label>
            <input
              type="text"
              value={state.author}
              onChange={(e) => setter({ ...state, author: e.target.value })}
              maxLength={60}
              placeholder="你的名字"
              required
            />
          </div>
          <div className={s.formRow}>
            <label>邮箱（可选，不会公开）</label>
            <input
              type="email"
              value={state.email}
              onChange={(e) => setter({ ...state, email: e.target.value })}
              maxLength={120}
              placeholder="email@example.com"
            />
          </div>
        </div>
        <div className={s.formRow}>
          <label>{isReply ? "回复内容 *" : "评论内容 *"}</label>
          <textarea
            value={state.content}
            onChange={(e) => setter({ ...state, content: e.target.value })}
            maxLength={2000}
            placeholder={isReply ? "礼貌友善地参与讨论…" : "写下你的想法…"}
            required
          />
        </div>
        <div className={s.honeypot} aria-hidden>
          <label>
            website (请不要填)
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={state._gotcha}
              onChange={(e) => setter({ ...state, _gotcha: e.target.value })}
            />
          </label>
        </div>
        {submitError && <div className={s.formError}>{submitError}</div>}
        {!isReply && info && <div className={s.formSuccess}>{info}</div>}
        <div className={s.formActions}>
          <button type="submit" className="btn primary" disabled={submitting}>
            {submitting ? "发送中…" : isReply ? "发表回复" : "发表评论"}
          </button>
          {isReply && (
            <button
              type="button"
              className="btn"
              onClick={() => { setReplyTo(null); setReplyForm(emptyForm); setSubmitError(null); }}
            >
              取消
            </button>
          )}
          <span className={s.info}>{state.content.length} / 2000</span>
        </div>
      </form>
    );
  }

  function renderComment(c: Comment, depth: number) {
    const isReply = depth > 0;
    return (
      <div key={c.id} className={isReply ? s.reply : s.item}>
        <div className={s.header}>
          <span className={s.author}>{c.author}</span>
          <span className={s.time}>{formatTime(c.createdAt)}</span>
          {!isReply && (
            <button
              type="button"
              className={s.replyBtn}
              onClick={() => {
                setReplyTo(replyTo === c.id ? null : c.id);
                setReplyForm(emptyForm);
                setSubmitError(null);
              }}
            >
              {replyTo === c.id ? "取消回复" : "回复"}
            </button>
          )}
        </div>
        <p className={s.body}>{c.content}</p>
        {!isReply && c.replies && c.replies.length > 0 && (
          <div className={s.replies}>
            {c.replies.map((r) => renderComment(r, depth + 1))}
          </div>
        )}
        {!isReply && replyTo === c.id && (
          <div style={{ marginTop: 10 }}>
            {renderForm(replyForm, setReplyForm, true, c.id)}
          </div>
        )}
      </div>
    );
  }

  return (
    <section className={s.section} aria-label="评论">
      <h3 className={s.heading}>
        评论
        <span className={s.count}>
          {loading ? "加载中…" : `${totalVisible} 条`}
        </span>
      </h3>

      {renderForm(form, setForm, false)}

      {error && <div className={s.formError}>加载评论失败：{error.message}</div>}

      {!loading && !error && rootComments.length === 0 && (
        <div className={s.empty}>还没有评论，来留下第一条吧～</div>
      )}

      <div className={s.list}>
        {rootComments.map((c) => renderComment(c, 0))}
      </div>
    </section>
  );
}
