/**
 * Jest Global Teardown — runs once after all test suites in a separate process.
 * Disconnects the Prisma client to close DB connections.
 */

const { PrismaClient } = require('@prisma/client');

module.exports = async () => {
  const prisma = new PrismaClient();
  await prisma.$disconnect();
  console.log('\n✅ Test run complete — database connections closed\n');
};
