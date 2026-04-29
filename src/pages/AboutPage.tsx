import s from "./pages.module.css";

export default function AboutPage() {
  return (
    <section className={s.detail}>
      <header className={s.pageHeader}>
        <div>
          <h2 className={s.pageTitle}>关于</h2>
          <p className={s.pageLead}>少一点噪音，多一点写自己想写的。</p>
        </div>
      </header>

      <div className={s.prose}>
        <p>
          你好，我是 <strong>Wumi</strong>。这是一个用 React 复刻 Hugo 主题
          <a href="https://github.com/D-Sketon/hugo-theme-reimu" target="_blank" rel="noreferrer">
            &nbsp;Reimu&nbsp;
          </a>
          视觉的演示博客。
        </p>
        <h2>这里会写一些</h2>
        <ul>
          <li>日常碎碎念与读书笔记</li>
          <li>前端 / 后端 / DevOps 的技术实践</li>
          <li>设计与 UI 细节的拆解</li>
        </ul>
        <h2>技术栈</h2>
        <ul>
          <li>React 19 + Vite + TypeScript</li>
          <li>react-router-dom v7</li>
          <li>纯 CSS Modules，无 UI 框架</li>
        </ul>
        <blockquote>
          页面所有数据来自 <code>src/data/posts.ts</code>，可随时替换成真实接口。
        </blockquote>
        <h2>联系我</h2>
        <p>
          GitHub / Mail 都在右侧个人卡片里 ~
        </p>
      </div>
    </section>
  );
}
