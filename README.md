# wumi~desu

一个全栈个人博客系统，前端采用 **React + Vite + TypeScript**，后端采用 **Express + Prisma (SQLite)**，整体风格参考hugo reimu 风格设计。

## 技术栈

| 层级 | 技术 |
| ---- | ---- |
| **前端** | React 19 + React Router 7 + Vite + TypeScript |
| **后端** | Express 4 + TypeScript + Prisma (SQLite) |
| **验证** | Zod（后端 DTO 校验） |
| **测试** | Vitest + Testing Library（前后端） |
| **包管理** | pnpm |

## 项目结构

```
wumi~desu/
├── index.html              # Vite 入口 HTML
├── package.json            # 前端依赖
├── vite.config.ts          # Vite 配置
├── tsconfig.json
├── src/                    # 前端源码
│   ├── App.tsx             # 路由 & 三栏布局
│   ├── main.tsx            # React 入口
│   ├── auth/               # 认证 (AuthContext)
│   ├── components/         # 公共组件
│   │   ├── TopNav.tsx      # 顶部导航
│   │   ├── Hero.tsx        # 页面 Hero 区域
│   │   ├── Sidebar.tsx     # 左侧个人信息卡片
│   │   ├── PostItem.tsx    # 文章列表项
│   │   ├── CommentSection.tsx # 评论区
│   │   └── Footer.tsx      # 页脚
│   ├── pages/
│   │   ├── HomePage.tsx    # 首页（文章列表 + 日历筛选）
│   │   ├── ArchivePage.tsx # 归档（分类/标签/日期筛选）
│   │   ├── PostPage.tsx    # 文章详情 /post/:slug
│   │   ├── AboutPage.tsx   # 关于我
│   │   ├── FriendPage.tsx  # 友链
│   │   └── admin/          # 管理后台
│   │       ├── AdminLayout.tsx
│   │       ├── AdminLoginPage.tsx
│   │       ├── AdminDashboard.tsx
│   │       ├── AdminPostEdit.tsx
│   │       └── AdminComments.tsx
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/                # 工具库 (api/date/format/markdown)
│   ├── types/              # TypeScript 类型
│   └── styles/             # 全局样式
├── server/                 # 后端
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma   # 数据模型
│   │   └── seed.ts         # 种子数据
│   └── src/
│       ├── app.ts          # Express 应用装配
│       ├── server.ts       # 进程入口
│       ├── config/         # 配置
│       ├── controllers/    # 控制器层
│       ├── services/       # 业务逻辑层
│       ├── routes/         # 路由
│       ├── validators/     # Zod 校验
│       ├── middlewares/    # 中间件
│       └── utils/          # 工具
```

## 环境要求

- **Node.js** >= 18
- **pnpm**（推荐）或 npm

## 快速开始

### 1. 安装依赖

```bash
# 安装前端依赖
pnpm install

# 安装后端依赖
cd server && pnpm install && cd ..
```

### 2. 配置环境变量

```bash
cp server/.env.example server/.env
```

### 3. 初始化数据库

```bash
cd server
npx prisma migrate dev --name init
npx prisma db seed        # 灌入示例数据（可选）
cd ..
```

### 4. 启动开发服务

**后端**（端口 4000）：

```bash
cd server
pnpm dev
```

**前端**（端口 5173）：

```bash
# 新开终端，在根目录
pnpm dev
```

打开 http://localhost:5173 即可访问。

## 管理后台

后台管理页面位于 **`/admin/*`** 路径下，登录后才能操作。

| 路径 | 说明 |
| ---- | ---- |
| `/admin/login` | 管理员登录页 |
| `/admin` | 仪表盘（文章/评论数概览 + 访问统计） |
| `/admin/posts/new` | 新建文章 |
| `/admin/posts/:id/edit` | 编辑文章 |
| `/admin/comments` | 评论审核（通过/删除） |

> 默认管理员账号配置在 `server/.env` 中（见 [环境变量](#2-配置环境变量)）：

| 变量 | 默认值 | 说明 |
| ---- | ------ | ---- |
| `ADMIN_USERNAME` | `admin` | 登录用户名 |
| `ADMIN_PASSWORD` | `replace-me` | 登录密码（**首次部署务必修改**） |
| `JWT_SECRET` | `replace-me-with-long-random-string` | JWT 签名密钥（**务必改为强随机串**） |

## 功能特性

### 前端
- **三栏布局**：左侧个人信息卡片 / 中间文章列表 / 右侧日历筛选
- **文章列表**：支持按分类、标签、日期筛选
- **文章详情**：Markdown 渲染
- **评论系统**：发表评论、回复评论、管理员审核
- **管理后台**：文章 CRUD、评论审核、访问统计看板（访问 `/admin/login` 登录）
- **响应式设计**：适配桌面端，带 hover 阴影与导航下划线动画

### 后端
- **RESTful API**：统一 JSON 响应格式
- **认证**：JWT + bcrypt 密码加密
- **文章管理**：增删改查 + 分页 + 筛选
- **分类/标签**：分类与标签管理
- **评论系统**：嵌套回复 + 审核流
- **访问统计**：PV 埋点 + 每日统计 + Top N 文章
- **参数校验**：Zod 做 DTO 层校验
- **安全**：helmet + cors + 错误统一处理

## API 概览

所有接口返回统一结构：

```json
{ "code": 0, "message": "ok", "data": {...} }
```

### 文章 `/api/posts`

| Method | Path | 说明 |
| ------ | ---- | ---- |
| GET | `/api/posts` | 列表（支持分页/分类/标签/关键字筛选） |
| GET | `/api/posts/:slug` | 按 slug 获取详情（自动 +1 浏览量） |
| POST | `/api/posts` | 创建 |
| PUT | `/api/posts/:id` | 更新 |
| DELETE | `/api/posts/:id` | 删除 |

### 分类 `/api/categories`

| Method | Path | 说明 |
| ------ | ---- | ---- |
| GET | `/api/categories` | 列表 |
| GET | `/api/categories/:id` | 详情 |
| POST | `/api/categories` | 创建 |
| PUT | `/api/categories/:id` | 更新 |
| DELETE | `/api/categories/:id` | 删除 |

### 评论 `/api/comments`

| Method | Path | 说明 |
| ------ | ---- | ---- |
| GET | `/api/comments?postId=1` | 列表（按文章过滤） |
| POST | `/api/comments` | 创建（支持 `parentId` 回复） |
| PATCH | `/api/comments/:id/approve` | 审核通过 / 撤销 |
| DELETE | `/api/comments/:id` | 删除 |

### 统计 `/api/stats`

| Method | Path | 说明 |
| ------ | ---- | ---- |
| GET | `/api/stats/summary` | 总览（总数 / 近 7 天 / top5 文章） |
| GET | `/api/stats/daily?days=30` | 最近 N 天每日访问量 |
| GET | `/api/stats/by-path?limit=20` | 按 URL 路径聚合 |
| GET | `/api/stats/recent?limit=50` | 最近访问明细 |

更多 API 细节见 [server/README.md](server/README.md)。

## 测试

```bash
# 前端测试
pnpm test

# 后端测试
cd server && pnpm test

# 带覆盖率
pnpm test:coverage
```

## 脚本

| 命令 | 说明 |
| ---- | ---- |
| `pnpm dev` | 启动前端开发服务器 |
| `pnpm build` | 构建前端产物 |
| `pnpm preview` | 预览构建产物 |
| `pnpm test` | 运行测试 |
| `pnpm test:coverage` | 测试 + 覆盖率 |

### 后端脚本（`server/` 目录下）

| 命令 | 说明 |
| ---- | ---- |
| `pnpm dev` | nodemon 热重载开发 |
| `pnpm build` | 编译到 `dist/` |
| `pnpm start` | 运行编译产物 |
| `pnpm prisma:studio` | 打开 Prisma Studio |
| `pnpm db:seed` | 灌入示例数据 |

