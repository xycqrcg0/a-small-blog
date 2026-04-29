import { prisma } from '../config/prisma';

export interface StatsSummary {
  posts: number;
  categories: number;
  tags: number;
  totalPosts: number;
  publishedPosts: number;
  totalCategories: number;
  totalComments: number;
  totalPageViews: number;
  viewsLast7Days: number;
  topPosts: Array<{ id: number; slug: string; title: string; viewCount: number }>;
}

export const StatsService = {
  async summary(): Promise<StatsSummary> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalPosts,
      publishedPosts,
      totalCategories,
      totalComments,
      totalPageViews,
      viewsLast7Days,
      topPosts,
      tagRows,
    ] = await Promise.all([
      prisma.post.count(),
      prisma.post.count({ where: { published: true } }),
      prisma.category.count(),
      prisma.comment.count(),
      prisma.pageView.count(),
      prisma.pageView.count({ where: { visitedAt: { gte: sevenDaysAgo } } }),
      prisma.post.findMany({
        orderBy: { viewCount: 'desc' },
        take: 5,
        select: { id: true, slug: true, title: true, viewCount: true },
      }),
      prisma.post.findMany({
        where: { published: true },
        select: { tags: true },
      }),
    ]);

    const tagSet = new Set<string>();
    for (const r of tagRows) {
      for (const t of r.tags.split(',')) {
        const tt = t.trim();
        if (tt) tagSet.add(tt);
      }
    }

    return {
      posts: publishedPosts,
      categories: totalCategories,
      tags: tagSet.size,
      totalPosts,
      publishedPosts,
      totalCategories,
      totalComments,
      totalPageViews,
      viewsLast7Days,
      topPosts,
    };
  },

  async daily(days = 30) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const rows = await prisma.pageView.findMany({
      where: { visitedAt: { gte: since } },
      select: { visitedAt: true },
    });

    const bucket = new Map<string, number>();
    for (const r of rows) {
      const day = r.visitedAt.toISOString().slice(0, 10);
      bucket.set(day, (bucket.get(day) ?? 0) + 1);
    }

    const result: Array<{ date: string; count: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      result.push({ date: key, count: bucket.get(key) ?? 0 });
    }
    return result;
  },

  async byPath(limit = 20) {
    const rows = await prisma.pageView.groupBy({
      by: ['path'],
      _count: { path: true },
      orderBy: { _count: { path: 'desc' } },
      take: limit,
    });
    return rows.map((r) => ({ path: r.path, count: r._count.path }));
  },

  async recent(limit = 50) {
    return prisma.pageView.findMany({
      orderBy: { visitedAt: 'desc' },
      take: limit,
    });
  },
};
