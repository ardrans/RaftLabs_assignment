/**
 * Prisma Client Singleton
 *
 * Prevents multiple Prisma client instances from being created
 * during development hot-reloading or in test environments.
 */

const { PrismaClient } = require('@prisma/client');

const globalForPrisma = global;

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['warn', 'error']
        : process.env.NODE_ENV === 'test'
          ? [] // Silent in tests — intentional errors don't pollute test output
          : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
