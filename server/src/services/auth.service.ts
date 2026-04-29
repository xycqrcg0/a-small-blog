import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

let cachedHash: string | null = null;

async function getPasswordHash(): Promise<string> {
  if (cachedHash) return cachedHash;
  cachedHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
  return cachedHash;
}

export interface JwtPayload {
  sub: string;
  username: string;
}

export const AuthService = {
  async verifyCredentials(username: string, password: string): Promise<JwtPayload | null> {
    if (username !== env.ADMIN_USERNAME) return null;
    const hash = await getPasswordHash();
    const ok = await bcrypt.compare(password, hash);
    if (!ok) return null;
    return { sub: env.ADMIN_USERNAME, username: env.ADMIN_USERNAME };
  },

  signToken(payload: JwtPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
  },

  verifyToken(token: string): JwtPayload {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === 'string') {
      throw new Error('invalid token payload');
    }
    return { sub: String(decoded.sub ?? ''), username: String((decoded as Record<string, unknown>).username ?? '') };
  },
};
