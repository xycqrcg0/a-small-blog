import styles from "./Footer.module.css";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={styles.line} />
      <div className={styles.row}>
        <span className={`icon-copyright ${styles.icon}`} aria-hidden />
        <span>2020 - {year}</span>
        <span className={styles.sep}>·</span>
        <span>Wumi</span>
      </div>
      <div className={styles.row}>
        基于&nbsp;
        <a href="https://gohugo.io/" target="_blank" rel="noreferrer">Hugo</a>
        &nbsp;Theme.
        <a href="https://github.com/D-Sketon/hugo-theme-reimu" target="_blank" rel="noreferrer">
          Reimu
        </a>
        &nbsp;· 用 React 复刻 UI 演示
      </div>
      <div className={styles.row}>
        <span className={`icon-eye ${styles.icon}`} aria-hidden />
        <span>总访问量&nbsp;—</span>
        <span className={styles.sep}>|</span>
        <span className={`icon-user ${styles.icon}`} aria-hidden />
        <span>总访客量&nbsp;—</span>
      </div>
    </footer>
  );
}
