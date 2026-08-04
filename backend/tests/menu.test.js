/**
 * Menu API — Integration Tests
 * Tests for: GET /api/v1/menu and GET /api/v1/menu/:id
 *
 * Strategy:
 *  - Create isolated test menu items in beforeAll (prefixed with [TEST])
 *  - Include one unavailable item to verify filtering
 *  - Clean up all [TEST] items in afterAll
 *  - Tests do not modify or delete seeded production data
 */

const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/db');

describe('Menu API', () => {
  let availableItem;
  let unavailableItem;
  let allTestItems;

  // ─── Setup ────────────────────────────────────────────────────
  beforeAll(async () => {
    // Clean stale test data from a previous interrupted run
    await prisma.menuItem.deleteMany({
      where: { name: { startsWith: '[TEST-MENU]' } },
    });

    // Create isolated test menu items
    await prisma.menuItem.createMany({
      data: [
        {
          name: '[TEST-MENU] Margherita Pizza',
          description: 'A test pizza for integration tests.',
          price: 10.99,
          imageUrl: 'https://images.unsplash.com/photo-1604068549290?w=400',
          category: 'Pizza',
          isAvailable: true,
        },
        {
          name: '[TEST-MENU] Classic Burger',
          description: 'A test burger for integration tests.',
          price: 8.99,
          imageUrl: 'https://images.unsplash.com/photo-1568901346375?w=400',
          category: 'Burgers',
          isAvailable: true,
        },
        {
          name: '[TEST-MENU] Unavailable Item',
          description: 'This item should be filtered out of menu responses.',
          price: 5.99,
          imageUrl: 'https://images.unsplash.com/photo-1461023058943?w=400',
          category: 'Drinks',
          isAvailable: false,
        },
      ],
    });

    allTestItems = await prisma.menuItem.findMany({
      where: { name: { startsWith: '[TEST-MENU]' } },
    });

    availableItem = allTestItems.find(i => i.isAvailable === true && i.name.includes('Pizza'));
    unavailableItem = allTestItems.find(i => i.isAvailable === false);
  });

  // ─── Teardown ─────────────────────────────────────────────────
  afterAll(async () => {
    await prisma.menuItem.deleteMany({
      where: { name: { startsWith: '[TEST-MENU]' } },
    });
    await prisma.$disconnect();
  });

  // ──────────────────────────────────────────────────────────────
  // GET /api/v1/menu
  // ──────────────────────────────────────────────────────────────
  describe('GET /api/v1/menu', () => {
    test('returns HTTP 200', async () => {
      const res = await request(app).get('/api/v1/menu');
      expect(res.status).toBe(200);
    });

    test('response body has success: true', async () => {
      const res = await request(app).get('/api/v1/menu');
      expect(res.body.success).toBe(true);
    });

    test('response body includes a count field', async () => {
      const res = await request(app).get('/api/v1/menu');
      expect(res.body).toHaveProperty('count');
      expect(typeof res.body.count).toBe('number');
      expect(res.body.count).toBeGreaterThan(0);
    });

    test('response data is an array', async () => {
      const res = await request(app).get('/api/v1/menu');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('count matches length of data array', async () => {
      const res = await request(app).get('/api/v1/menu');
      expect(res.body.count).toBe(res.body.data.length);
    });

    test('each item has required fields: id, name, description, price, imageUrl, category', async () => {
      const res = await request(app).get('/api/v1/menu');
      const requiredFields = ['id', 'name', 'description', 'price', 'imageUrl', 'category'];
      res.body.data.forEach(item => {
        requiredFields.forEach(field => {
          expect(item).toHaveProperty(field);
        });
      });
    });

    test('price field is a number for all items', async () => {
      const res = await request(app).get('/api/v1/menu');
      res.body.data.forEach(item => {
        expect(typeof item.price).toBe('number');
        expect(item.price).toBeGreaterThan(0);
      });
    });

    test('does NOT return unavailable items (isAvailable: false)', async () => {
      const res = await request(app).get('/api/v1/menu');
      const unavailable = res.body.data.find(item => item.id === unavailableItem.id);
      expect(unavailable).toBeUndefined();
    });

    test('all returned items have isAvailable: true', async () => {
      const res = await request(app).get('/api/v1/menu');
      res.body.data.forEach(item => {
        expect(item.isAvailable).toBe(true);
      });
    });

    test('returns content-type application/json', async () => {
      const res = await request(app).get('/api/v1/menu');
      expect(res.headers['content-type']).toMatch(/application\/json/);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // GET /api/v1/menu/:id
  // ──────────────────────────────────────────────────────────────
  describe('GET /api/v1/menu/:id', () => {
    test('returns HTTP 200 for a valid menu item ID', async () => {
      const res = await request(app).get(`/api/v1/menu/${availableItem.id}`);
      expect(res.status).toBe(200);
    });

    test('response body has success: true', async () => {
      const res = await request(app).get(`/api/v1/menu/${availableItem.id}`);
      expect(res.body.success).toBe(true);
    });

    test('returns the correct item by ID', async () => {
      const res = await request(app).get(`/api/v1/menu/${availableItem.id}`);
      expect(res.body.data.id).toBe(availableItem.id);
      expect(res.body.data.name).toBe(availableItem.name);
    });

    test('returned item has all required fields', async () => {
      const res = await request(app).get(`/api/v1/menu/${availableItem.id}`);
      const item = res.body.data;
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('description');
      expect(item).toHaveProperty('price');
      expect(item).toHaveProperty('imageUrl');
      expect(item).toHaveProperty('category');
      expect(item).toHaveProperty('isAvailable');
    });

    test('price is a positive number', async () => {
      const res = await request(app).get(`/api/v1/menu/${availableItem.id}`);
      expect(typeof res.body.data.price).toBe('number');
      expect(res.body.data.price).toBeGreaterThan(0);
    });

    test('returns HTTP 404 for a non-existent item ID (valid UUID)', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await request(app).get(`/api/v1/menu/${nonExistentId}`);
      expect(res.status).toBe(404);
    });

    test('404 response has success: false', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await request(app).get(`/api/v1/menu/${nonExistentId}`);
      expect(res.body.success).toBe(false);
    });

    test('404 response includes a message field', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const res = await request(app).get(`/api/v1/menu/${nonExistentId}`);
      expect(res.body).toHaveProperty('message');
      expect(typeof res.body.message).toBe('string');
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Health check (quick sanity test for the overall app)
  // ──────────────────────────────────────────────────────────────
  describe('GET /health', () => {
    test('returns HTTP 200 and API status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/running/i);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // 404 for unknown routes
  // ──────────────────────────────────────────────────────────────
  describe('Unknown routes', () => {
    test('returns HTTP 404 for unregistered route', async () => {
      const res = await request(app).get('/api/v1/unknown-endpoint');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
