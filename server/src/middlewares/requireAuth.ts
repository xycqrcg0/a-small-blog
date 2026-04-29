import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { HttpError } from '../utils/httpError';

declare global {
  namespace Express {
    interface Request {
      auth?: { username: string };
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return next(new HttpError(401, 'Missing or malformed Authorization header'));
  const token = match[1].trim();
  try {
    const payload = AuthService.verifyToken(token);
    req.auth = { username: payload.username };
    return next();
  } catch {
    return next(new HttpError(401, 'Invalid or expired token'));
  }
}
