import type { Request, Response } from 'express';
import { PostService } from '../services/post.service';
import {
  createPostSchema,
  updatePostSchema,
  listPostQuerySchema,
} from '../validators/post.schema';
import { ok, created } from '../utils/response';
import { badRequest } from '../utils/httpError';

export const PostController = {
  async list(req: Request, res: Response) {
    const query = listPostQuerySchema.parse(req.query);
    const isAdmin = Boolean(req.auth);
    const result = await PostService.list(query, isAdmin);
    return ok(res, result);
  },

  async listDates(_req: Request, res: Response) {
    return ok(res, await PostService.listDates());
  },

  async listTags(_req: Request, res: Response) {
    return ok(res, await PostService.listTags());
  },

  async getBySlug(req: Request, res: Response) {
    const { slug } = req.params;
    if (!slug) throw badRequest('slug required');
    const isAdmin = Boolean(req.auth);
    const post = await PostService.getBySlug(slug, isAdmin);
    return ok(res, post);
  },

  async create(req: Request, res: Response) {
    const dto = createPostSchema.parse(req.body);
    const post = await PostService.create(dto);
    return created(res, post);
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw badRequest('invalid id');
    const dto = updatePostSchema.parse(req.body);
    const post = await PostService.update(id, dto);
    return ok(res, post);
  },

  async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw badRequest('invalid id');
    const result = await PostService.remove(id);
    return ok(res, result, 'deleted');
  },
};
