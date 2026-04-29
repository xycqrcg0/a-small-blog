import { NavLink, Outlet, useNavigate, Navigate } from "react-router-dom";
import s from "./admin.module.css";
import { useAuth } from "../../auth/AuthContext";

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className={s.shell}>
        <div className={s.content}><div className={s.card}>验证中…</div></div>
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <div className={s.shell}>
      <header className={s.topbar}>
        <div className={s.topbarInner}>
          <div className={s.brand}>~<em>Wumi</em>~ <small>Admin</small></div>
          <nav className={s.nav}>
            <NavLink end to="/admin" className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ""}`}>
              文章
            </NavLink>
            <NavLink to="/admin/posts/new" className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ""}`}>
              新建
            </NavLink>
            <NavLink to="/admin/comments" className={({ isActive }) => `${s.navLink} ${isActive ? s.active : ""}`}>
              评论
            </NavLink>
            <NavLink to="/" className={s.navLink}>
              ← 返回前台
            </NavLink>
          </nav>
          <div className={s.right}>
            <span>{user.username}</span>
            <button
              type="button"
              className="btn"
              onClick={() => { logout(); navigate("/admin/login"); }}
            >
              登出
            </button>
          </div>
        </div>
      </header>

      <main className={s.content}>
        <Outlet />
      </main>
    </div>
  );
}
