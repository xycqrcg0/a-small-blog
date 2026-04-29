import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(`[env] missing required env var: ${name}`);
  }
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: process.env.DATABASE_URL ?? 'file:./dev.db',
  CORS_ORIGIN: (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  ADMIN_USERNAME: required('ADMIN_USERNAME', process.env.ADMIN_USERNAME),
  ADMIN_PASSWORD: required('ADMIN_PASSWORD', process.env.ADMIN_PASSWORD),
  JWT_SECRET:     required('JWT_SECRET',     process.env.JWT_SECRET),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
};

export const isDev = env.NODE_ENV !== 'production';
