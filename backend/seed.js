const path = require('path');
const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');
const Stock = require('./models/Stock');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const SAMPLE_MENU_ITEMS = [
  {
    name: 'Butter Chicken',
    description: 'Tender chicken simmered in a rich spiced tomato and butter gravy.',
    price: 14.99,
    category: 'Indian',
    available: true,
  },
  {
    name: 'Paneer Tikka Masala',
    description: 'Char-grilled cottage cheese cubes in creamy masala sauce.',
    price: 12.99,
    category: 'Vegetarian',
    available: true,
  },
  {
    name: 'Grilled Herb Salmon',
    description: 'Atlantic salmon fillet served with roasted vegetables and lemon butter.',
    price: 18.5,
    category: 'Continental',
    available: true,
  },
  {
    name: 'Schezwan Hakka Noodles',
    description: 'Wok-tossed noodles with crisp seasonal vegetables and Schezwan chili sauce.',
    price: 10.99,
    category: 'Chinese',
    available: true,
  },
  {
    name: 'Pepperoni & Roast Chicken Pizza',
    description: 'Stone-baked crust topped with mozzarella, pepperoni, and herb chicken.',
    price: 16.0,
    category: 'Non-Vegetarian',
    available: true,
  },
];

const SAMPLE_STOCK_ITEMS = [
  { itemName: 'Basmati Rice', quantity: 50, unit: 'kg', minThreshold: 15 },
  { itemName: 'Chicken Breast', quantity: 30, unit: 'kg', minThreshold: 10 },
  { itemName: 'Paneer', quantity: 20, unit: 'kg', minThreshold: 5 },
  { itemName: 'Cooking Oil', quantity: 25, unit: 'L', minThreshold: 8 },
];

async function seedDatabase() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI);
  }

  const existingMenu = await MenuItem.countDocuments();
  if (existingMenu === 0) {
    await MenuItem.insertMany(SAMPLE_MENU_ITEMS);
  }

  const existingStock = await Stock.countDocuments();
  if (existingStock === 0) {
    await Stock.insertMany(SAMPLE_STOCK_ITEMS);
  }

  return {
    menuCount: await MenuItem.countDocuments(),
    stockCount: await Stock.countDocuments(),
  };
}

if (require.main === module) {
  seedDatabase()
    .then((counts) => {
      console.log('Seed complete:', counts);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, SAMPLE_MENU_ITEMS, SAMPLE_STOCK_ITEMS };
