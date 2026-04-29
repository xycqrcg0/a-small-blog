import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const at = (iso: string) => new Date(iso + 'T08:00:00.000Z');

async function main() {
  console.log('[seed] start');

  await prisma.pageView.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();

  const [essay, design, dev, tech] = await Promise.all([
    prisma.category.create({ data: { name: '随笔', slug: 'essay',  description: '日常碎碎念' } }),
    prisma.category.create({ data: { name: '设计', slug: 'design', description: 'UI/UX 笔记' } }),
    prisma.category.create({ data: { name: '开发', slug: 'dev',    description: '工程实践' } }),
    prisma.category.create({ data: { name: '技术', slug: 'tech',   description: '技术笔记' } }),
  ]);
  console.log('[seed] categories: 4');

  const lipsum = (title: string) => `# ${title}

这是一篇示例文章，用来演示前后端对接：

- 顶部 hero 大图与站名
- 顶部导航 4 项：首页 / 归档 / 关于 / 友链
- 左侧 sidebar 迷你日历、个人卡、标签云、最新文章
- 右侧主区是文章列表 / 详情

> 内容可以随时替换成真实 Markdown。

## 小段落

喜欢的东西要慢慢写，页面就先保持简洁。`;

  const postsData = [
    { slug: 'hello-wumi',                title: 'Hello, wumi~desu',            date: '2026-04-22', excerpt: '用一个更轻量的结构复刻 Mizuki 的博客气质：大留白、淡蓝粉点缀、卡片阴影与一点点渐变。', tags: 'start,daily',  categoryId: essay.id,  viewCount: 42, wordCount: 213, seed: 'wumi-hello' },
    { slug: 'design-notes-card-hover',   title: '卡片 hover 阴影：克制但有反馈', date: '2026-04-15', excerpt: '把阴影做浅一点，再配合轻微上移，让卡片看起来像浮起来但不喧宾夺主。',                   tags: 'ui,css,notes', categoryId: design.id, viewCount: 17, wordCount: 168, seed: 'wumi-card' },
    { slug: 'archive-and-filters',       title: '归档页：按分类与标签快速筛选',  date: '2026-04-08', excerpt: '示例实现了一个简易过滤器：点击 chip 就能筛选分类/标签，并可一键清除。',                 tags: 'react,router,filter', categoryId: dev.id,  viewCount: 9,  wordCount: 245, seed: 'wumi-archive' },
    { slug: 'go-redis-pipelined',        title: '关于 go-redis TxPipelined 的小坑', date: '2026-03-26', excerpt: '在事务里用 Result() 是没有意义的，命令还没真正执行；要么把命令拿出来，要么读 cmd 返回值。', tags: 'go,redis',     categoryId: tech.id,   viewCount: 5,  wordCount: 412, seed: 'wumi-goredis' },
    { slug: 'learning-sites',            title: '学习网站整理',                  date: '2026-03-12', excerpt: '积累一些值得收藏的学习与开发参考站点。',                                                 tags: '网站,daily',   categoryId: essay.id,  viewCount: 3,  wordCount: 96,  seed: 'wumi-sites' },
    { slug: 'css-variables-guide',       title: 'CSS 变量是怎么管理的',          date: '2026-02-20', excerpt: '变量命名按层级走：调色板 → 语义 token → 组件层。三层之间不能跳。',                        tags: 'css,tokens',   categoryId: design.id, viewCount: 2,  wordCount: 320, seed: 'wumi-css' },
  ];

  for (const p of postsData) {
    await prisma.post.create({
      data: {
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: lipsum(p.title),
        featuredImage: `https://picsum.photos/seed/${p.seed}/640/400`,
        tags: p.tags,
        categoryId: p.categoryId,
        viewCount: p.viewCount,
        wordCount: p.wordCount,
        createdAt: at(p.date),
        updatedAt: at(p.date),
      },
    });
  }
  console.log(`[seed] posts: ${postsData.length}`);

  const firstPost = await prisma.post.findUnique({ where: { slug: 'hello-wumi' } });
  if (firstPost) {
    const c = await prisma.comment.create({
      data: {
        postId: firstPost.id,
        author: '路过的旅人',
        email: 'guest@example.com',
        content: '欢迎上线！',
      },
    });
    await prisma.comment.create({
      data: {
        postId: firstPost.id,
        author: '博主',
        content: '谢谢～',
        parentId: c.id,
      },
    });
    console.log('[seed] comments: 2');
  }

  await prisma.pageView.createMany({
    data: [
      { path: '/api/posts' },
      { path: '/api/posts/hello-wumi', postId: firstPost?.id ?? null },
      { path: '/api/categories' },
    ],
  });
  console.log('[seed] pageViews: 3');
  console.log('[seed] done');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
