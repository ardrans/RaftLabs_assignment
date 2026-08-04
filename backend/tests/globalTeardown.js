/**
 * Jest Global Teardown — runs once after all test suites
 * Cleans up the Prisma client connections.
 */

const { PrismaClient } = require('@prisma/client');

module.exports = async () => {
  const prisma = new PrismaClient();
  await prisma.$disconnect();
  console.log('\n✅ Test database connections closed\n');
};
