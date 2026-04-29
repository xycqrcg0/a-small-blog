import type { Request, Response } from 'express';
import { StatsService } from '../services/stats.service';
import { ok } from '../utils/response';
import { z } from 'zod';

const daysQuery = z.object({
  days: z.coerce.number().int().positive().max(365).default(30),
});

const limitQuery = z.object({
  limit: z.coerce.number().int().positive().max(200).default(20),
});

export const StatsController = {
  async summary(_req: Request, res: Response) {
    return ok(res, await StatsService.summary());
  },
  async daily(req: Request, res: Response) {
    const { days } = daysQuery.parse(req.query);
    return ok(res, await StatsService.daily(days));
  },
  async byPath(req: Request, res: Response) {
    const { limit } = limitQuery.parse(req.query);
    return ok(res, await StatsService.byPath(limit));
  },
  async recent(req: Request, res: Response) {
    const { limit } = limitQuery.parse(req.query);
    return ok(res, await StatsService.recent(limit));
  },
};
