import type { ErrorRequestHandler, Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError';
import { fail } from '../utils/response';
import { isDev } from '../config/env';

export const notFoundHandler = (req: Request, res: Response, _next: NextFunction) => {
  fail(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Zod 参数校验错误
  if (err instanceof ZodError) {
    const first = err.issues[0];
    const msg = first ? `${first.path.join('.')}: ${first.message}` : 'Validation error';
    return fail(res, 400, msg, 400);
  }

  // 业务/HTTP 错误
  if (err instanceof HttpError) {
    return fail(res, err.status, err.message, err.code);
  }

  // 其余未知异常
  // eslint-disable-next-line no-console
  console.error('[unhandled]', err);
  const message = isDev && err instanceof Error ? err.message : 'Internal Server Error';
  return fail(res, 500, message, 500);
};
