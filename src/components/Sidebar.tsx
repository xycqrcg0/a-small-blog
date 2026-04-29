import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import s from "./Sidebar.module.css";
import {
  useDatesWithPosts,
  usePosts,
  useStats,
  useTags,
} from "../hooks/usePosts";
import {
  daysInMonth,
  makeISO,
  mondayIndex,
  startOfMonth,
  todayISO,
} from "../lib/date";
import avatar from "../assets/avatar.svg";

type Props = {
  selectedDate: string | null;
  onSelectDate: (iso: string | null) => void;
  selectedTag?: string | null;
  onSelectTag?: (t: string | null) => void;
};

const week = ["一", "二", "三", "四", "五", "六", "日"];

export default function Sidebar({
  selectedDate,
  onSelectDate,
  selectedTag = null,
  onSelectTag,
}: Props) {
  const { data: stats } = useStats();
  const { data: tagList } = useTags();
  const { data: dates } = useDatesWithPosts();
  const { data: recentData } = usePosts({ pageSize: 5 });

  const datesWithPosts = useMemo(() => new Set(dates ?? []), [dates]);
  const recent = recentData?.items ?? [];

  const now = new Date();
  const firstPostDate = useMemo(() => {
    if (!dates || dates.length === 0) return null;
    return [...dates].sort((a, b) => a.localeCompare(b))[0] ?? null;
  }, [dates]);
  const initial = (selectedDate ?? firstPostDate ?? todayISO()).split("-");
  const [y, setY] = useState(Number(initial[0]) || now.getFullYear());
  const [mo, setMo] = useState(Number(initial[1]) || now.getMonth() + 1);

  const first = startOfMonth(y, mo);
  const pad = mondayIndex(first);
  const total = daysInMonth(y, mo);
  const totalCells = Math.ceil((pad + total) / 7) * 7;
  const today = todayISO();

  const prevMonth = () => (mo === 1 ? (setY(y - 1), setMo(12)) : setMo(mo - 1));
  const nextMonth = () => (mo === 12 ? (setY(y + 1), setMo(1)) : setMo(mo + 1));

  return (
    <aside className={s.sidebar} aria-label="侧边栏">
      <div className={s.widget}>
        <h3 className={s.widgetTitle}>日历</h3>
        <div className={s.calNav}>
          <button type="button" className={s.calNavBtn} onClick={prevMonth} aria-label="上一月">‹</button>
          <span className={s.calMonth}>{y} / {String(mo).padStart(2, "0")}</span>
          <button type="button" className={s.calNavBtn} onClick={nextMonth} aria-label="下一月">›</button>
        </div>
        <div className={s.calWeek}>
          {week.map((w) => (<div key={w} className={s.calWeekCell}>{w}</div>))}
        </div>
        <div className={s.calGrid}>
          {Array.from({ length: totalCells }).map((_, idx) => {
            const day = idx - pad + 1;
            const inMonth = day >= 1 && day <= total;
            const iso = inMonth ? makeISO(y, mo, day) : null;
            const isToday = iso !== null && iso === today;
            const isSelected = iso !== null && iso === selectedDate;
            const hasPost = iso !== null && datesWithPosts.has(iso);
            const cls = [
              s.calCell,
              isToday ? s.today : "",
              isSelected ? s.selected : "",
              hasPost ? s.hasPost : "",
            ].join(" ");
            return (
              <button
                type="button"
                key={idx}
                disabled={!inMonth}
                className={cls}
                title={hasPost ? "这一天有文章" : undefined}
                onClick={() => {
                  if (!iso) return;
                  onSelectDate(selectedDate === iso ? null : iso);
                }}
              >
                {inMonth ? day : ""}
              </button>
            );
          })}
        </div>
        {selectedDate ? (
          <button type="button" className={s.calClear} onClick={() => onSelectDate(null)}>
            清除日期筛选
          </button>
        ) : (
          <div className={s.calHint}>点击有圆点的日期查看对应文章</div>
        )}
      </div>

      <div className={s.widget}>
        <div className={s.profile}>
          <img className={s.avatar} src={avatar} alt="wumi" />
          <h3 className={s.name}>Wumi</h3>
          <p className={s.bio}>≧∇≦</p>
          <div className={s.stats}>
            <div className={s.stat}>
              <div className={s.statNum}>{stats?.posts ?? "—"}</div>
              <div className={s.statLabel}>文章</div>
            </div>
            <div className={s.stat}>
              <div className={s.statNum}>{stats?.categories ?? "—"}</div>
              <div className={s.statLabel}>分类</div>
            </div>
            <div className={s.stat}>
              <div className={s.statNum}>{stats?.tags ?? "—"}</div>
              <div className={s.statLabel}>标签</div>
            </div>
          </div>
          <div className={s.social}>
            <a
              className={`${s.socialIcon} icon-github`}
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            />
            <a
              className={`${s.socialIcon} icon-mail`}
              href="mailto:hi@example.com"
              aria-label="Mail"
            />
          </div>
        </div>
      </div>

      <div className={s.widget}>
        <h3 className={s.widgetTitle}>标签云</h3>
        <div className={s.tagCloud}>
          {(tagList ?? []).map((t) => (
            <a
              key={t}
              href="#"
              className={selectedTag === t ? s.activeTag : ""}
              onClick={(e) => {
                e.preventDefault();
                onSelectTag?.(selectedTag === t ? null : t);
              }}
            >
              {t}
            </a>
          ))}
        </div>
      </div>

      <div className={s.widget}>
        <h3 className={s.widgetTitle}>最新文章</h3>
        <ul className={s.recent}>
          {recent.map((p) => (
            <li key={p.slug}>
              <Link to={`/post/${p.slug}`}>{p.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
