import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1).max(60),
  password: z.string().min(1).max(200),
});

export type LoginDTO = z.infer<typeof loginSchema>;
