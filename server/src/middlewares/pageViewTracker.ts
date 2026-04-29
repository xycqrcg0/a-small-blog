import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';

/**
 * 访问统计中间件：对所有以 /api 开头的 GET 请求做异步埋点。
 * - 忽略统计接口自身（避免死循环记录）
 * - 如果 URL 形如 /api/posts/:slug，自动解析 postId 记录到 PageView.postId 并自增 Post.viewCount
 * - 使用 fire-and-forget：埋点失败不阻塞主请求
 */
export function pageViewTracker(req: Request, _res: Response, next: NextFunction) {
  if (req.method !== 'GET') return next();
  const path = req.originalUrl.split('?')[0] ?? req.originalUrl;
  if (path.startsWith('/api/stats')) return next(); // 跳过统计接口自身
  if (!path.startsWith('/api')) return next();

  const referer = (req.headers['referer'] as string) || null;
  const userAgent = (req.headers['user-agent'] as string) || null;
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || null;

  // 匹配 /api/posts/:slug 详情，用于 postId 打点
  const detailMatch = path.match(/^\/api\/posts\/([^/]+)$/);
  const slug = detailMatch?.[1];

  // 异步执行，不阻塞响应
  void (async () => {
    try {
      let postId: number | null = null;
      if (slug) {
        const post = await prisma.post.findUnique({ where: { slug }, select: { id: true } });
        if (post) {
          postId = post.id;
          await prisma.post.update({
            where: { id: post.id },
            data: { viewCount: { increment: 1 } },
          });
        }
      }
      await prisma.pageView.create({
        data: { path, referer, userAgent, ip, postId },
      });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('[pageViewTracker] failed:', (e as Error).message);
    }
  })();

  next();
}
