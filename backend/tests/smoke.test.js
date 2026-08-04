/**
 * Smoke test — verifies Jest is configured and running correctly.
 * Will be replaced with actual API tests in Phase 3.
 */

describe('Test Infrastructure', () => {
  test('Jest is configured and running', () => {
    expect(true).toBe(true);
  });

  test('Node environment is available', () => {
    expect(process.env).toBeDefined();
  });
});
