import { prisma } from '../config/prisma';
import { badRequest, notFound } from '../utils/httpError';
import type {
  CreateCommentDTO,
  ListCommentQuery,
} from '../validators/comment.schema';

export const CommentService = {
  async list(q: ListCommentQuery, isAdmin = false) {
    const where: Record<string, unknown> = {};
    if (q.postId) where.postId = q.postId;
    if (q.approved !== undefined) {
      where.approved = q.approved;
    } else if (!isAdmin) {
      where.approved = true;
    }

    const includeReplies = isAdmin
      ? { replies: { orderBy: { createdAt: 'asc' as const } } }
      : { replies: { where: { approved: true }, orderBy: { createdAt: 'asc' as const } } };

    const [total, items] = await Promise.all([
      prisma.comment.count({ where }),
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        include: includeReplies,
      }),
    ]);

    return { total, page: q.page, pageSize: q.pageSize, items };
  },

  async create(dto: CreateCommentDTO) {
    const post = await prisma.post.findUnique({ where: { id: dto.postId } });
    if (!post) throw notFound('Post');

    if (dto.parentId) {
      const parent = await prisma.comment.findUnique({ where: { id: dto.parentId } });
      if (!parent) throw notFound('Parent comment');
      if (parent.postId !== dto.postId) {
        throw badRequest('parent comment does not belong to this post');
      }
    }

    return prisma.comment.create({
      data: {
        postId: dto.postId,
        author: dto.author,
        email: dto.email ?? null,
        content: dto.content,
        parentId: dto.parentId ?? null,
      },
    });
  },

  async approve(id: number, approved: boolean) {
    const c = await prisma.comment.findUnique({ where: { id } });
    if (!c) throw notFound('Comment');
    return prisma.comment.update({ where: { id }, data: { approved } });
  },

  async remove(id: number) {
    const c = await prisma.comment.findUnique({ where: { id } });
    if (!c) throw notFound('Comment');
    await prisma.comment.delete({ where: { id } });
    return { id };
  },
};
