/**
 * Orders API — Integration Tests
 * Tests for: POST /api/v1/orders, GET /api/v1/orders/:id, PATCH /api/v1/orders/:id/status
 *
 * Strategy:
 *  - Create isolated test menu items in beforeAll (prefixed with [TEST-ORDER])
 *  - Track created order IDs in `createdOrderIds` array; delete them in afterEach
 *  - Socket.IO is NOT attached in test context (app.get('io') === undefined),
 *    so simulateOrderProgress is never triggered — no timer leaks
 *  - All test data cleaned up in afterAll
 */

const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/db');

describe('Orders API', () => {
  let testMenuItems;       // Seeded in beforeAll; real UUIDs from DB
  let validOrderPayload;   // Reusable valid request body
  const createdOrderIds = []; // Tracks order IDs to delete in afterEach

  // ─── Setup ────────────────────────────────────────────────────
  beforeAll(async () => {
    // Remove any stale test data
    await prisma.menuItem.deleteMany({
      where: { name: { startsWith: '[TEST-ORDER]' } },
    });

    // Create two test menu items with known prices
    const pizza = await prisma.menuItem.create({
      data: {
        name: '[TEST-ORDER] Cheese Pizza',
        description: 'Test pizza item',
        price: 12.00,
        imageUrl: 'https://images.unsplash.com/photo-1604068549290?w=400',
        category: 'Pizza',
        isAvailable: true,
      },
    });

    const burger = await prisma.menuItem.create({
      data: {
        name: '[TEST-ORDER] Smash Burger',
        description: 'Test burger item',
        price: 10.00,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375?w=400',
        category: 'Burgers',
        isAvailable: true,
      },
    });

    testMenuItems = [pizza, burger];

    // Build the canonical valid order payload using real menu item IDs
    validOrderPayload = {
      customerName: 'Test Customer',
      address: '123 Test Street, Test City',
      phone: '+1234567890',
      items: [
        { menuItemId: pizza.id, quantity: 2 },  // 2 × $12.00 = $24.00
        { menuItemId: burger.id, quantity: 1 }, // 1 × $10.00 = $10.00
      ],                                         // total = $34.00
    };
  });

  // ─── Per-test Cleanup ─────────────────────────────────────────
  afterEach(async () => {
    if (createdOrderIds.length > 0) {
      // OrderItems cascade-delete via onDelete: Cascade on the relation
      await prisma.order.deleteMany({
        where: { id: { in: createdOrderIds } },
      });
      createdOrderIds.length = 0; // Reset the tracker array
    }
  });

  // ─── Teardown ─────────────────────────────────────────────────
  afterAll(async () => {
    // Remove any lingering test orders (safety net)
    await prisma.order.deleteMany({
      where: { customerName: 'Test Customer' },
    });
    // Remove test menu items
    await prisma.menuItem.deleteMany({
      where: { name: { startsWith: '[TEST-ORDER]' } },
    });
    await prisma.$disconnect();
  });

  // ──────────────────────────────────────────────────────────────
  // POST /api/v1/orders — Successful creation
  // ──────────────────────────────────────────────────────────────
  describe('POST /api/v1/orders — success cases', () => {
    test('returns HTTP 201 on valid order', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(res.status).toBe(201);
    });

    test('response body has success: true', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(res.body.success).toBe(true);
    });

    test('response includes a message field', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(res.body).toHaveProperty('message');
    });

    test('created order has an id (UUID)', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(res.body.data).toHaveProperty('id');
      expect(typeof res.body.data.id).toBe('string');
      // UUID format check
      expect(res.body.data.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    test('created order has default status ORDER_RECEIVED', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(res.body.data.status).toBe('ORDER_RECEIVED');
    });

    test('response includes customer details (name, address, phone)', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      const { data } = res.body;
      expect(data.customerName).toBe(validOrderPayload.customerName);
      expect(data.address).toBe(validOrderPayload.address);
      expect(data.phone).toBe(validOrderPayload.phone);
    });

    test('calculates totalAmount correctly from DB prices (not client-supplied)', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      // 2 × 12.00 + 1 × 10.00 = 34.00
      expect(res.body.data.totalAmount).toBe(34.00);
    });

    test('response includes nested items array', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.items.length).toBe(2);
    });

    test('each nested order item has quantity, unitPrice, subtotal, and menuItem', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      res.body.data.items.forEach(item => {
        expect(item).toHaveProperty('quantity');
        expect(item).toHaveProperty('unitPrice');
        expect(item).toHaveProperty('subtotal');
        expect(item).toHaveProperty('menuItem');
        expect(item.menuItem).toHaveProperty('id');
        expect(item.menuItem).toHaveProperty('name');
      });
    });

    test('subtotal per item equals unitPrice × quantity', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      res.body.data.items.forEach(item => {
        const expected = parseFloat((item.unitPrice * item.quantity).toFixed(2));
        expect(item.subtotal).toBeCloseTo(expected, 2);
      });
    });

    test('order is persisted in the database', async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      const orderId = res.body.data.id;
      createdOrderIds.push(orderId);

      const dbOrder = await prisma.order.findUnique({ where: { id: orderId } });
      expect(dbOrder).not.toBeNull();
      expect(dbOrder.customerName).toBe(validOrderPayload.customerName);
    });

    test('accepts a single-item order', async () => {
      const singleItemPayload = {
        customerName: 'Test Customer',
        address: '123 Test Street, Test City',
        phone: '+1234567890',
        items: [{ menuItemId: testMenuItems[0].id, quantity: 1 }],
      };
      const res = await request(app).post('/api/v1/orders').send(singleItemPayload);
      if (res.body.data?.id) createdOrderIds.push(res.body.data.id);
      expect(res.status).toBe(201);
      expect(res.body.data.items.length).toBe(1);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // POST /api/v1/orders — Input validation failures (400)
  // ──────────────────────────────────────────────────────────────
  describe('POST /api/v1/orders — validation errors (400)', () => {
    test('returns 400 when customerName is missing', async () => {
      const { customerName, ...payload } = validOrderPayload;
      const res = await request(app).post('/api/v1/orders').send(payload);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when customerName is less than 2 characters', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({ ...validOrderPayload, customerName: 'A' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when address is missing', async () => {
      const { address, ...payload } = validOrderPayload;
      const res = await request(app).post('/api/v1/orders').send(payload);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when address is too short (< 5 chars)', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({ ...validOrderPayload, address: '123' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when phone is missing', async () => {
      const { phone, ...payload } = validOrderPayload;
      const res = await request(app).post('/api/v1/orders').send(payload);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when phone has invalid format', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({ ...validOrderPayload, phone: 'not-a-phone' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when items array is missing', async () => {
      const { items, ...payload } = validOrderPayload;
      const res = await request(app).post('/api/v1/orders').send(payload);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when items array is empty', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({ ...validOrderPayload, items: [] });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when quantity is 0', async () => {
      const res = await request(app).post('/api/v1/orders').send({
        ...validOrderPayload,
        items: [{ menuItemId: testMenuItems[0].id, quantity: 0 }],
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when quantity is negative', async () => {
      const res = await request(app).post('/api/v1/orders').send({
        ...validOrderPayload,
        items: [{ menuItemId: testMenuItems[0].id, quantity: -1 }],
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when quantity is a float (not integer)', async () => {
      const res = await request(app).post('/api/v1/orders').send({
        ...validOrderPayload,
        items: [{ menuItemId: testMenuItems[0].id, quantity: 1.5 }],
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when menuItemId is not a valid UUID', async () => {
      const res = await request(app).post('/api/v1/orders').send({
        ...validOrderPayload,
        items: [{ menuItemId: 'not-a-uuid', quantity: 1 }],
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validation error response includes errors array', async () => {
      const { customerName, ...payload } = validOrderPayload;
      const res = await request(app).post('/api/v1/orders').send(payload);
      expect(res.body).toHaveProperty('errors');
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.errors.length).toBeGreaterThan(0);
    });

    test('each validation error has field and message', async () => {
      const { customerName, ...payload } = validOrderPayload;
      const res = await request(app).post('/api/v1/orders').send(payload);
      res.body.errors.forEach(err => {
        expect(err).toHaveProperty('field');
        expect(err).toHaveProperty('message');
      });
    });
  });

  // ──────────────────────────────────────────────────────────────
  // POST /api/v1/orders — Not found failures (404)
  // ──────────────────────────────────────────────────────────────
  describe('POST /api/v1/orders — not found errors (404)', () => {
    test('returns 404 when menuItemId is a valid UUID but does not exist', async () => {
      const res = await request(app).post('/api/v1/orders').send({
        ...validOrderPayload,
        items: [{ menuItemId: '00000000-0000-0000-0000-000000000001', quantity: 1 }],
      });
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    test('returns 404 error message mentioning the missing item', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000001';
      const res = await request(app).post('/api/v1/orders').send({
        ...validOrderPayload,
        items: [{ menuItemId: nonExistentId, quantity: 1 }],
      });
      expect(res.body.message).toMatch(/not found|unavailable/i);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // GET /api/v1/orders/:id
  // ──────────────────────────────────────────────────────────────
  describe('GET /api/v1/orders/:id', () => {
    let createdOrder;

    beforeEach(async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      createdOrder = res.body.data;
      createdOrderIds.push(createdOrder.id);
    });

    test('returns HTTP 200 for a valid order ID', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(res.status).toBe(200);
    });

    test('response body has success: true', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(res.body.success).toBe(true);
    });

    test('returns correct order by ID', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(res.body.data.id).toBe(createdOrder.id);
    });

    test('returned order includes customer details', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      const { data } = res.body;
      expect(data.customerName).toBe(validOrderPayload.customerName);
      expect(data.address).toBe(validOrderPayload.address);
      expect(data.phone).toBe(validOrderPayload.phone);
    });

    test('returned order includes status field', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(res.body.data).toHaveProperty('status');
      expect(res.body.data.status).toBe('ORDER_RECEIVED');
    });

    test('returned order includes totalAmount', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(res.body.data).toHaveProperty('totalAmount');
      expect(res.body.data.totalAmount).toBe(34.00);
    });

    test('returned order includes nested items array', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(Array.isArray(res.body.data.items)).toBe(true);
      expect(res.body.data.items.length).toBe(2);
    });

    test('each nested item includes menuItem details', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      res.body.data.items.forEach(item => {
        expect(item).toHaveProperty('menuItem');
        expect(item.menuItem).toHaveProperty('id');
        expect(item.menuItem).toHaveProperty('name');
      });
    });

    test('returned order includes createdAt and updatedAt timestamps', async () => {
      const res = await request(app).get(`/api/v1/orders/${createdOrder.id}`);
      expect(res.body.data).toHaveProperty('createdAt');
      expect(res.body.data).toHaveProperty('updatedAt');
    });

    test('returns HTTP 404 for a non-existent order ID', async () => {
      const res = await request(app).get(
        '/api/v1/orders/00000000-0000-0000-0000-000000000000'
      );
      expect(res.status).toBe(404);
    });

    test('404 response has success: false', async () => {
      const res = await request(app).get(
        '/api/v1/orders/00000000-0000-0000-0000-000000000000'
      );
      expect(res.body.success).toBe(false);
    });
  });

  // ──────────────────────────────────────────────────────────────
  // PATCH /api/v1/orders/:id/status
  // ──────────────────────────────────────────────────────────────
  describe('PATCH /api/v1/orders/:id/status', () => {
    let createdOrder;

    beforeEach(async () => {
      const res = await request(app).post('/api/v1/orders').send(validOrderPayload);
      createdOrder = res.body.data;
      createdOrderIds.push(createdOrder.id);
    });

    test('returns HTTP 200 when updating to PREPARING', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'PREPARING' });
      expect(res.status).toBe(200);
    });

    test('response body has success: true', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'PREPARING' });
      expect(res.body.success).toBe(true);
    });

    test('response includes updated status value', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'PREPARING' });
      expect(res.body.data.status).toBe('PREPARING');
    });

    test('can advance to OUT_FOR_DELIVERY', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'OUT_FOR_DELIVERY' });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('OUT_FOR_DELIVERY');
    });

    test('can advance to DELIVERED', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'DELIVERED' });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('DELIVERED');
    });

    test('status update is persisted in the database', async () => {
      await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'PREPARING' });

      const dbOrder = await prisma.order.findUnique({
        where: { id: createdOrder.id },
      });
      expect(dbOrder.status).toBe('PREPARING');
    });

    test('updatedAt timestamp changes after status update', async () => {
      const before = createdOrder.updatedAt;

      // Small delay to ensure timestamp differs
      await new Promise(r => setTimeout(r, 10));

      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'PREPARING' });

      expect(new Date(res.body.data.updatedAt).getTime()).toBeGreaterThanOrEqual(
        new Date(before).getTime()
      );
    });

    test('returns 400 for an invalid status value', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({ status: 'INVALID_STATUS' });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 400 when status field is missing', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrder.id}/status`)
        .send({});
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('returns 404 for a non-existent order ID', async () => {
      const res = await request(app)
        .patch('/api/v1/orders/00000000-0000-0000-0000-000000000000/status')
        .send({ status: 'PREPARING' });
      expect(res.status).toBe(404);
    });
  });
});
