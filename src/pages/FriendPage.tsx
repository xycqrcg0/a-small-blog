import s from "./pages.module.css";

type Friend = { name: string; url: string; desc: string };

const friends: Friend[] = [
  { name: "Reimu Theme", url: "https://github.com/D-Sketon/hugo-theme-reimu", desc: "本站视觉灵感的来源" },
  { name: "Hugo", url: "https://gohugo.io/", desc: "原作者使用的静态生成器" },
  { name: "React", url: "https://react.dev/", desc: "本站使用的前端框架" },
  { name: "Vite", url: "https://vitejs.dev/", desc: "极快的开发体验" },
];

export default function FriendPage() {
  return (
    <section>
      <header className={s.pageHeader}>
        <div>
          <h2 className={s.pageTitle}>友链</h2>
          <p className={s.pageLead}>感谢这些项目与朋友。</p>
        </div>
      </header>

      <div className={s.friendGrid}>
        {friends.map((f) => (
          <a
            key={f.name}
            className={s.friendCard}
            href={f.url}
            target="_blank"
            rel="noreferrer"
          >
            <div className={s.friendAvatar}>{f.name[0]}</div>
            <div style={{ minWidth: 0 }}>
              <h3 className={s.friendName}>{f.name}</h3>
              <p className={s.friendDesc}>{f.desc}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
