# wumi-blog-server

`wumi~desu` 博客项目的**后端**。采用经典 **MVC 架构**，技术栈：

- 运行时：Node.js (>= 18)
- 语言：TypeScript
- 框架：Express 4
- ORM：Prisma (SQLite)
- 参数校验：Zod
- 安全 & 日志：helmet / cors / morgan

---

## 目录结构

```
server/
├── prisma/
│   ├── schema.prisma        # 数据模型（4 张表）
│   └── seed.ts              # 种子数据
├── src/
│   ├── config/
│   │   ├── env.ts           # 环境变量加载
│   │   └── prisma.ts        # PrismaClient 单例
│   ├── controllers/         # C - 控制器（HTTP 入口）
│   │   ├── post.controller.ts
│   │   ├── category.controller.ts
│   │   ├── comment.controller.ts
│   │   └── stats.controller.ts
│   ├── services/            # 业务逻辑（数据库操作层）
│   │   ├── post.service.ts
│   │   ├── category.service.ts
│   │   ├── comment.service.ts
│   │   └── stats.service.ts
│   ├── routes/              # 路由注册
│   │   ├── index.ts
│   │   ├── post.routes.ts
│   │   ├── category.routes.ts
│   │   ├── comment.routes.ts
│   │   └── stats.routes.ts
│   ├── validators/          # Zod schema（DTO 层）
│   │   ├── post.schema.ts
│   │   ├── category.schema.ts
│   │   └── comment.schema.ts
│   ├── middlewares/
│   │   ├── asyncHandler.ts
│   │   ├── errorHandler.ts
│   │   └── pageViewTracker.ts   # 访问统计中间件（全局生效）
│   ├── utils/
│   │   ├── response.ts      # 统一响应封装
│   │   └── httpError.ts     # 业务异常
│   ├── app.ts               # Express 应用装配
│   └── server.ts            # 进程入口
├── .env / .env.example
├── nodemon.json
├── package.json
└── tsconfig.json
```

> Prisma 生成的 **Model** 类型（数据模型 M 层）通过 `@prisma/client` 暴露，整个应用共用 `prisma` 单例。

---

## 快速开始

```bash
cd server
npm install                      # 或 pnpm install / yarn
npx prisma migrate dev --name init   # 建表 + 生成 client
npm run db:seed                  # 灌入示例数据（可选）
npm run dev                      # 启动开发服务 http://localhost:4000
```

健康检查：

```bash
curl http://localhost:4000/health
```

---

## API 一览

所有接口返回统一结构：

```json
{ "code": 0, "message": "ok", "data": {...} }
```

### 文章 `/api/posts`

| Method | Path              | 说明                                               |
| ------ | ----------------- | -------------------------------------------------- |
| GET    | `/api/posts`      | 列表，支持 `page/pageSize/categoryId/tag/keyword/published` |
| GET    | `/api/posts/:slug`| 按 slug 获取详情（自动 +1 浏览量）                |
| POST   | `/api/posts`      | 创建                                               |
| PUT    | `/api/posts/:id`  | 更新                                               |
| DELETE | `/api/posts/:id`  | 删除                                               |

### 分类 `/api/categories`

| Method | Path                      | 说明 |
| ------ | ------------------------- | ---- |
| GET    | `/api/categories`         | 列表 |
| GET    | `/api/categories/:id`     | 详情 |
| POST   | `/api/categories`         | 创建 |
| PUT    | `/api/categories/:id`     | 更新 |
| DELETE | `/api/categories/:id`     | 删除 |

### 评论 `/api/comments`

| Method | Path                            | 说明                      |
| ------ | ------------------------------- | ------------------------- |
| GET    | `/api/comments?postId=1`        | 列表（按文章过滤）        |
| POST   | `/api/comments`                 | 创建（支持 `parentId` 回复） |
| PATCH  | `/api/comments/:id/approve`     | 审核通过 / 撤销            |
| DELETE | `/api/comments/:id`             | 删除                       |

### 访问统计 `/api/stats`

| Method | Path                          | 说明                                |
| ------ | ----------------------------- | ----------------------------------- |
| GET    | `/api/stats/summary`          | 总览（总数 / 近 7 天 / top5 文章）  |
| GET    | `/api/stats/daily?days=30`    | 最近 N 天每日访问量                 |
| GET    | `/api/stats/by-path?limit=20` | 按 URL 路径聚合                     |
| GET    | `/api/stats/recent?limit=50`  | 最近访问明细                        |

### 访问埋点（自动）

`pageViewTracker` 中间件对所有 `GET /api/**`（除 `/api/stats/*` 外）做异步埋点：
- 记录 `path / referer / userAgent / ip / visitedAt`
- 如果是文章详情 `GET /api/posts/:slug`，额外关联 `postId` 并 `Post.viewCount +1`
- fire-and-forget，不阻塞主请求

---

## 脚本

| 命令                   | 作用                    |
| ---------------------- | ----------------------- |
| `npm run dev`          | nodemon 热重载          |
| `npm run build`        | 编译到 `dist/`          |
| `npm start`            | 跑编译后的产物          |
| `npm run prisma:migrate` | 应用 schema 迁移      |
| `npm run prisma:studio`  | 打开 Prisma Studio    |
| `npm run db:seed`      | 灌入示例数据            |

---

## 与前端对接

前端（根目录）默认跑在 `http://localhost:5173`，后端默认 `http://localhost:4000`。
在 `.env` 中通过 `CORS_ORIGIN` 控制跨域白名单；可写成 `http://localhost:5173,http://127.0.0.1:5173`。
