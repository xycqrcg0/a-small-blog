import { NavLink } from "react-router-dom";
import styles from "./TopNav.module.css";

type Item = { to: string; label: string; icon: string; end?: boolean };

const items: Item[] = [
  { to: "/",        label: "首页", icon: "\ue632", end: true },
  { to: "/archive", label: "归档", icon: "\ue606" },
  { to: "/about",   label: "关于", icon: "\ue647" },
  { to: "/friend",  label: "友链", icon: "\ue639" },
];

export default function TopNav() {
  return (
    <header className={styles.topNav}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.brand}>
          <span>~<em>Wumi</em>~</span>
          <small>wumi~desu</small>
        </NavLink>

        <nav className={styles.links} aria-label="主导航">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.active : ""}`
              }
            >
              <span className={styles.linkIcon}>{it.icon}</span>
              {it.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
