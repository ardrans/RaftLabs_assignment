/**
 * Prisma Seed Script
 * Run: npm run seed
 *
 * Populates the database with sample menu items using royalty-free
 * Unsplash image URLs.
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const menuItems = [
  // ─────────────── PIZZA ───────────────
  {
    name: 'Margherita Pizza',
    description: 'Classic wood-fired pizza with San Marzano tomatoes, fresh mozzarella, and fragrant basil leaves.',
    price: 12.99,
    imageUrl: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=600&q=80',
    category: 'Pizza',
    isAvailable: true,
  },
  {
    name: 'Pepperoni Feast',
    description: 'Loaded with premium pepperoni, mozzarella, and a rich marinara sauce on a hand-tossed crust.',
    price: 14.99,
    imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&q=80',
    category: 'Pizza',
    isAvailable: true,
  },
  {
    name: 'BBQ Chicken Pizza',
    description: 'Smoky BBQ sauce base with grilled chicken, red onions, jalapeños, and three-cheese blend.',
    price: 15.99,
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
    category: 'Pizza',
    isAvailable: true,
  },

  // ─────────────── BURGERS ───────────────
  {
    name: 'Classic Smash Burger',
    description: 'Double smashed beef patty with American cheese, caramelized onions, pickles, and special sauce.',
    price: 11.99,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    category: 'Burgers',
    isAvailable: true,
  },
  {
    name: 'Crispy Chicken Burger',
    description: 'Buttermilk-fried chicken fillet, coleslaw, pickled jalapeños, and sriracha mayo in a brioche bun.',
    price: 12.49,
    imageUrl: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600&q=80',
    category: 'Burgers',
    isAvailable: true,
  },
  {
    name: 'Mushroom Swiss Burger',
    description: 'Grass-fed beef, sautéed mushrooms, Swiss cheese, arugula, and truffle aioli.',
    price: 13.49,
    imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&q=80',
    category: 'Burgers',
    isAvailable: true,
  },

  // ─────────────── SALADS ───────────────
  {
    name: 'Caesar Salad',
    description: 'Crisp romaine, shaved parmesan, house-made croutons, and classic Caesar dressing.',
    price: 9.99,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80',
    category: 'Salads',
    isAvailable: true,
  },
  {
    name: 'Greek Village Salad',
    description: 'Tomatoes, cucumbers, kalamata olives, red onion, and creamy feta with oregano vinaigrette.',
    price: 10.49,
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&q=80',
    category: 'Salads',
    isAvailable: true,
  },
  {
    name: 'Quinoa Power Bowl',
    description: 'Tri-color quinoa, roasted sweet potato, avocado, chickpeas, and tahini lemon dressing.',
    price: 11.49,
    imageUrl: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&q=80',
    category: 'Salads',
    isAvailable: true,
  },

  // ─────────────── DRINKS ───────────────
  {
    name: 'Fresh Lemonade',
    description: 'Hand-squeezed lemonade with mint, served over crushed ice. Refreshingly tart and sweet.',
    price: 3.99,
    imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&q=80',
    category: 'Drinks',
    isAvailable: true,
  },
  {
    name: 'Mango Lassi',
    description: 'Creamy blend of alphonso mango, yogurt, cardamom, and a touch of rose water.',
    price: 4.99,
    imageUrl: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600&q=80',
    category: 'Drinks',
    isAvailable: true,
  },
  {
    name: 'Cold Brew Coffee',
    description: '24-hour slow-steeped cold brew concentrate served with oat milk and vanilla syrup.',
    price: 4.49,
    imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80',
    category: 'Drinks',
    isAvailable: true,
  },
];

async function main() {
  console.log('🌱 Seeding database...\n');

  // Clear existing items
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();

  // Seed menu items
  for (const item of menuItems) {
    const created = await prisma.menuItem.create({ data: item });
    console.log(`  ✅ Created: ${created.name} (${created.category}) — $${created.price}`);
  }

  console.log(`\n🎉 Seeded ${menuItems.length} menu items successfully!`);
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
