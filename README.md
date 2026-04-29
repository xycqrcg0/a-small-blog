# wumi~desu (frontend demo)

一个静态演示用的个人博客前端（无后端），整体风格参考 `matsuzaka-yuki/Mizuki` 的气质并做了简化，同时加入二次元/anime 风格装饰：三栏布局（左个人卡片 / 中间窄栏文章列表 / 右日历筛选），带 hover 阴影与导航下划线动画。

## 环境要求

- Node.js（建议 18+ 或 20+）
- npm（随 Node 自带）

## 本地运行（Windows / PowerShell）

在 `c:\code`：

```bash
npm install
npm run dev
```

然后打开 `http://localhost:5173`。

构建与预览：

```bash
npm run build
npm run preview
```

## 页面

- **首页**：文章**列表**（左侧信息 + 右侧封面），支持右侧日历日期筛选
- **文章归档**：按分类/标签 chips 过滤（可一键清除），并叠加日期筛选
- **关于我**：静态介绍页
- **文章详情**：`/post/:slug`，使用轻量的“分段 + 极简标题/引用/列表”渲染（无额外依赖）

## 示例数据

静态文章数据在：

- `src/data/posts.ts`

封面图资源在：

- `src/assets/cover-*.svg`
- anime 占位贴纸在：`src/assets/anime-sticker.svg`

## 目录结构（关键）

- `src/App.tsx`：站点壳子 + 顶部导航 + **三栏布局** + 路由
- `src/pages/*`：各页面
- `src/components/PostListItem.tsx`：文章列表条目（无 Read More，整条可点）
- `src/components/TagChips.tsx`：归档筛选 chips
- `src/components/LeftProfileCard.tsx`：左侧个人信息卡片
- `src/components/RightCalendar.tsx`：右侧日历（点击日期筛选）
- `src/styles/layout.module.css`：三栏布局
- `src/styles/global.css`：全局样式变量与通用类（`container/btn/chip`）

