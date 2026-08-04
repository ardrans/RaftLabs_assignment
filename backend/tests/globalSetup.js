/**
 * Jest Global Setup — runs once before all test suites in a separate process.
 *
 * Strategy: Migrations are already applied via `npm run migrate`.
 * This setup simply verifies the DB connection is reachable before
 * the test suite runs, failing fast with a clear message if not.
 */

const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

module.exports = async () => {
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    console.log('\n✅ Database connection verified — Jest starting\n');
  } catch (err) {
    console.error('\n❌ Could not connect to database:', err.message);
    console.error('   Make sure DATABASE_URL in .env is correct and PostgreSQL is running.\n');
    throw err;
  } finally {
    await prisma.$disconnect();
  }
};
