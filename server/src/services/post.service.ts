import { prisma } from '../config/prisma';
import { notFound, conflict } from '../utils/httpError';
import type {
  CreatePostDTO,
  UpdatePostDTO,
  ListPostQuery,
} from '../validators/post.schema';

const tagsToString = (tags?: string[]) =>
  tags && tags.length ? tags.map((t) => t.trim()).filter(Boolean).join(',') : '';

type PostWithCategory = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  published: boolean;
  viewCount: number;
  wordCount: number;
  tags: string;
  categoryId: number | null;
  category: { id: number; name: string; slug: string; description: string | null } | null;
  createdAt: Date;
  updatedAt: Date;
};

const postToDTO = <T extends Partial<PostWithCategory> & { tags: string; createdAt: Date }>(p: T) => ({
  ...p,
  tags: p.tags ? p.tags.split(',').filter(Boolean) : [],
  date: p.createdAt.toISOString().slice(0, 10),
  category: p.category?.name ?? null,
  categoryObject: p.category ?? null,
});

export const PostService = {
  async list(q: ListPostQuery, isAdmin = false) {
    const where: Record<string, unknown> = {};
    if (q.categoryId) where.categoryId = q.categoryId;
    if (q.category) where.category = { name: q.category };
    if (q.published !== undefined) {
      where.published = q.published;
    } else if (!isAdmin) {
      where.published = true;
    }
    if (q.keyword) {
      where.OR = [
        { title: { contains: q.keyword } },
        { excerpt: { contains: q.keyword } },
        { content: { contains: q.keyword } },
      ];
    }
    if (q.tag) where.tags = { contains: q.tag };

    const [total, items] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        include: { category: true, _count: { select: { comments: { where: { approved: true } } } } },
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
    ]);

    return {
      total,
      page: q.page,
      pageSize: q.pageSize,
      items: items.map((p) => postToDTO(p as unknown as PostWithCategory)),
    };
  },

  async listDates() {
    const rows = await prisma.post.findMany({
      where: { published: true },
      select: { createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    const set = new Set<string>();
    for (const r of rows) set.add(r.createdAt.toISOString().slice(0, 10));
    return Array.from(set);
  },

  async listTags() {
    const rows = await prisma.post.findMany({
      where: { published: true },
      select: { tags: true },
    });
    const set = new Set<string>();
    for (const r of rows) {
      for (const t of r.tags.split(',')) {
        const tt = t.trim();
        if (tt) set.add(tt);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  },

  async getBySlug(slug: string, isAdmin = false) {
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        category: true,
        comments: {
          where: { approved: true, parentId: null },
          orderBy: { createdAt: 'desc' },
          include: {
            replies: {
              where: { approved: true },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });
    if (!post) throw notFound('Post');
    if (!isAdmin && !post.published) throw notFound('Post');
    return postToDTO(post as unknown as PostWithCategory);
  },

  async getById(id: number) {
    const post = await prisma.post.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!post) throw notFound('Post');
    return postToDTO(post as unknown as PostWithCategory);
  },

  async create(dto: CreatePostDTO) {
    const dup = await prisma.post.findUnique({ where: { slug: dto.slug } });
    if (dup) throw conflict(`slug '${dto.slug}' already exists`);

    const created = await prisma.post.create({
      data: {
        slug: dto.slug,
        title: dto.title,
        excerpt: dto.excerpt ?? null,
        content: dto.content,
        featuredImage: dto.featuredImage ?? null,
        published: dto.published ?? true,
        wordCount: dto.wordCount ?? dto.content.length,
        tags: tagsToString(dto.tags),
        categoryId: dto.categoryId ?? null,
      },
      include: { category: true },
    });
    return postToDTO(created as unknown as PostWithCategory);
  },

  async update(id: number, dto: UpdatePostDTO) {
    await this.getById(id);
    if (dto.slug) {
      const dup = await prisma.post.findFirst({
        where: { slug: dto.slug, NOT: { id } },
      });
      if (dup) throw conflict(`slug '${dto.slug}' already exists`);
    }
    const updated = await prisma.post.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.excerpt !== undefined && { excerpt: dto.excerpt }),
        ...(dto.content !== undefined && { content: dto.content }),
        ...(dto.featuredImage !== undefined && { featuredImage: dto.featuredImage }),
        ...(dto.published !== undefined && { published: dto.published }),
        ...(dto.wordCount !== undefined && { wordCount: dto.wordCount }),
        ...(dto.tags !== undefined && { tags: tagsToString(dto.tags) }),
        ...(dto.categoryId !== undefined && { categoryId: dto.categoryId ?? null }),
      },
      include: { category: true },
    });
    return postToDTO(updated as unknown as PostWithCategory);
  },

  async remove(id: number) {
    await this.getById(id);
    await prisma.post.delete({ where: { id } });
    return { id };
  },
};
