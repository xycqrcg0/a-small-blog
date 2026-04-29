import { z } from 'zod';

export const createCommentSchema = z.object({
  postId: z.number().int().positive(),
  author: z.string().min(1).max(60),
  email: z.string().email().max(120).optional().or(z.literal('').transform(() => undefined)),
  content: z.string().min(1).max(2000),
  parentId: z.number().int().positive().optional(),
  _gotcha: z.string().max(0).optional(),
});

export const listCommentQuerySchema = z.object({
  postId: z.coerce.number().int().positive().optional(),
  approved: z
    .union([z.literal('true'), z.literal('false')])
    .transform((v) => v === 'true')
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export type CreateCommentDTO = z.infer<typeof createCommentSchema>;
export type ListCommentQuery = z.infer<typeof listCommentQuerySchema>;
