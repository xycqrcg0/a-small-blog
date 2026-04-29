import type { Request, Response } from 'express';
import { CommentService } from '../services/comment.service';
import {
  createCommentSchema,
  listCommentQuerySchema,
} from '../validators/comment.schema';
import { ok, created } from '../utils/response';
import { badRequest } from '../utils/httpError';
import { z } from 'zod';

const parseId = (raw: string | undefined): number => {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('invalid id');
  return id;
};

const approveSchema = z.object({ approved: z.boolean() });

export const CommentController = {
  async list(req: Request, res: Response) {
    const q = listCommentQuerySchema.parse(req.query);
    const isAdmin = Boolean(req.auth);
    return ok(res, await CommentService.list(q, isAdmin));
  },
  async create(req: Request, res: Response) {
    const { _gotcha, ...dto } = createCommentSchema.parse(req.body);
    void _gotcha;
    return created(res, await CommentService.create(dto));
  },
  async approve(req: Request, res: Response) {
    const { approved } = approveSchema.parse(req.body);
    return ok(res, await CommentService.approve(parseId(req.params.id), approved));
  },
  async remove(req: Request, res: Response) {
    return ok(res, await CommentService.remove(parseId(req.params.id)), 'deleted');
  },
};
