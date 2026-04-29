import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return next();
  try {
    const payload = AuthService.verifyToken(match[1].trim());
    req.auth = { username: payload.username };
  } catch {
  }
  next();
}
