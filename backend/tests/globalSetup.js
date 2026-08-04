/**
 * Jest Global Setup — runs once before all test suites
 * Creates the test database and runs Prisma migrations against it.
 */

const { execSync } = require('child_process');

module.exports = async () => {
  // Point Prisma at the test DB
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST || process.env.DATABASE_URL;

  try {
    // Run migrations on the test database
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: { ...process.env },
    });
    console.log('\n✅ Test database migrations applied\n');
  } catch (error) {
    console.error('❌ Failed to apply test migrations:', error.message);
    throw error;
  }
};
