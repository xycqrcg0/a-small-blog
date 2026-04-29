import type { Response } from 'express';

/**
 * 统一响应封装。前端只需看 code === 0 是否成功。
 */
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T | null;
}

export function ok<T>(res: Response, data: T, message = 'ok'): Response {
  const body: ApiResponse<T> = { code: 0, message, data };
  return res.status(200).json(body);
}

export function created<T>(res: Response, data: T, message = 'created'): Response {
  const body: ApiResponse<T> = { code: 0, message, data };
  return res.status(201).json(body);
}

export function fail(
  res: Response,
  status: number,
  message: string,
  code = status
): Response {
  const body: ApiResponse<null> = { code, message, data: null };
  return res.status(status).json(body);
}
