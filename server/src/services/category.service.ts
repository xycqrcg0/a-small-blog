import { prisma } from '../config/prisma';
import { conflict, notFound } from '../utils/httpError';
import type { CreateCategoryDTO, UpdateCategoryDTO } from '../validators/category.schema';

export const CategoryService = {
  async list() {
    return prisma.category.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { posts: true } } },
    });
  },

  async getById(id: number) {
    const c = await prisma.category.findUnique({ where: { id } });
    if (!c) throw notFound('Category');
    return c;
  },

  async create(dto: CreateCategoryDTO) {
    const dup = await prisma.category.findFirst({
      where: { OR: [{ name: dto.name }, { slug: dto.slug }] },
    });
    if (dup) throw conflict('Category name or slug already exists');
    return prisma.category.create({ data: dto });
  },

  async update(id: number, dto: UpdateCategoryDTO) {
    await this.getById(id);
    if (dto.name || dto.slug) {
      const dup = await prisma.category.findFirst({
        where: {
          NOT: { id },
          OR: [
            ...(dto.name ? [{ name: dto.name }] : []),
            ...(dto.slug ? [{ slug: dto.slug }] : []),
          ],
        },
      });
      if (dup) throw conflict('Category name or slug already exists');
    }
    return prisma.category.update({ where: { id }, data: dto });
  },

  async remove(id: number) {
    await this.getById(id);
    await prisma.category.delete({ where: { id } });
    return { id };
  },
};
