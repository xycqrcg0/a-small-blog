import type { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * 包装 async controller，自动把 reject 的错误交给 errorHandler。
 * 避免每个 controller 都写 try/catch。
 */
export const asyncHandler =
  <T extends RequestHandler>(fn: T): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
