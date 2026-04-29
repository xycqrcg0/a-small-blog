import type { Request, Response } from 'express';
import { CategoryService } from '../services/category.service';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/category.schema';
import { ok, created } from '../utils/response';
import { badRequest } from '../utils/httpError';

const parseId = (raw: string | undefined): number => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('invalid id');
  return id;
};

export const CategoryController = {
  async list(_req: Request, res: Response) {
    return ok(res, await CategoryService.list());
  },
  async getById(req: Request, res: Response) {
    return ok(res, await CategoryService.getById(parseId(req.params.id)));
  },
  async create(req: Request, res: Response) {
    const dto = createCategorySchema.parse(req.body);
    return created(res, await CategoryService.create(dto));
  },
  async update(req: Request, res: Response) {
    const dto = updateCategorySchema.parse(req.body);
    return ok(res, await CategoryService.update(parseId(req.params.id), dto));
  },
  async remove(req: Request, res: Response) {
    return ok(res, await CategoryService.remove(parseId(req.params.id)), 'deleted');
  },
};
