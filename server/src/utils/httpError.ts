/**
 * 业务/HTTP 可识别异常。抛出后由 errorHandler 中间件统一捕获。
 */
export class HttpError extends Error {
  public readonly status: number;
  public readonly code: number;

  constructor(status: number, message: string, code?: number) {
    super(message);
    this.status = status;
    this.code = code ?? status;
    this.name = 'HttpError';
  }
}

export const notFound = (what = 'Resource') => new HttpError(404, `${what} not found`);
export const badRequest = (msg = 'Bad request') => new HttpError(400, msg);
export const conflict = (msg = 'Conflict') => new HttpError(409, msg);
