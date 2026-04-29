import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { loginSchema } from '../validators/auth.schema';
import { HttpError } from '../utils/httpError';
import { ok } from '../utils/response';

export const AuthController = {
  async login(req: Request, res: Response) {
    const { username, password } = loginSchema.parse(req.body);
    const payload = await AuthService.verifyCredentials(username, password);
    if (!payload) throw new HttpError(401, 'Invalid username or password');
    const token = AuthService.signToken(payload);
    return ok(res, { token, user: { username: payload.username } }, 'login ok');
  },

  async me(req: Request, res: Response) {
    return ok(res, { user: req.auth });
  },
};
