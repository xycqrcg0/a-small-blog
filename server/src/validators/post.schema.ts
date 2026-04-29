import { z } from 'zod';

export const createPostSchema = z.object({
  slug: z.string().min(1).max(160).regex(/^[a-z0-9\-_.]+$/i, 'invalid slug'),
  title: z.string().min(1).max(200),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1),
  featuredImage: z.string().max(500).optional(),
  published: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  categoryId: z.number().int().positive().optional(),
  wordCount: z.number().int().min(0).optional(),
});

export const updatePostSchema = createPostSchema.partial();

export const listPostQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10),
  categoryId: z.coerce.number().int().positive().optional(),
  category: z.string().min(1).max(60).optional(),
  tag: z.string().optional(),
  keyword: z.string().optional(),
  published: z
    .union([z.literal('true'), z.literal('false')])
    .transform((v) => v === 'true')
    .optional(),
});

export type CreatePostDTO = z.infer<typeof createPostSchema>;
export type UpdatePostDTO = z.infer<typeof updatePostSchema>;
export type ListPostQuery = z.infer<typeof listPostQuerySchema>;
