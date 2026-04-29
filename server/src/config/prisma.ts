import { PrismaClient } from '@prisma/client';
import { isDev } from './env';

/**
 * 全局单例 PrismaClient，避免 nodemon 热重载时反复实例化导致连接泄漏。
 */
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: isDev ? ['warn', 'error'] : ['error'],
  });

if (isDev) global.__prisma = prisma;
