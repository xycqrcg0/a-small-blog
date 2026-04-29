import { useState, type FormEvent } from "react";
import { useNavigate, Navigate, useLocation } from "react-router-dom";
import s from "./admin.module.css";
import { useAuth } from "../../auth/AuthContext";

export default function AdminLoginPage() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className={s.content}><div className={s.card}>加载中…</div></div>;
  if (user) return <Navigate to="/admin" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      const next = (location.state as { from?: string } | null)?.from ?? "/admin";
      navigate(next, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={s.shell}>
      <main className={s.content}>
        <div className={`${s.card} ${s.loginBox}`}>
          <h1 className={s.loginTitle}>管理后台登录</h1>
          <p className={s.loginLead}>仅站点管理员可以登录。</p>
          <form onSubmit={onSubmit}>
            <div className={s.field}>
              <label htmlFor="username">用户名</label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className={s.field}>
              <label htmlFor="password">密码</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <div className={s.errMsg}>{error}</div>}
            <div className={s.actionRow}>
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? "登录中…" : "登录"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
