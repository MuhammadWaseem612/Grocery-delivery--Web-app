/**
 * seeder.js — Database Seeder
 * Populates the DB with sample categories and products for testing
 * Run: node utils/seeder.js --import   (to seed)
 * Run: node utils/seeder.js --destroy  (to clear)
 */
const mongoose  = require('mongoose');
const dotenv    = require('dotenv');
const Category  = require('../models/Category');
const Product   = require('../models/Product');
const User      = require('../models/User');

dotenv.config({ path: '../.env' });

const categories = [
  { name: 'Dairy & Eggs',    description: 'Fresh milk, cheese, eggs, yogurt', image: '/images/dairy.jpg' },
  { name: 'Fruits',          description: 'Fresh seasonal fruits',             image: '/images/fruits.jpg' },
  { name: 'Vegetables',      description: 'Farm-fresh vegetables',             image: '/images/vegetables.jpg' },
  { name: 'Bakery',          description: 'Fresh bread, cakes, pastries',      image: '/images/bakery.jpg' },
  { name: 'Beverages',       description: 'Juices, water, soft drinks',        image: '/images/beverages.jpg' },
  { name: 'Snacks',          description: 'Chips, crackers, cookies',          image: '/images/snacks.jpg' },
  { name: 'Cooking Essentials', description: 'Oils, spices, condiments',       image: '/images/cooking.jpg' },
  { name: 'Rice & Grains',   description: 'Rice, pasta, oats, cereals',        image: '/images/grains.jpg' },
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    await Category.deleteMany();
    await Product.deleteMany();

    const createdCategories = await Category.insertMany(categories);
    const catMap = {};
    createdCategories.forEach(c => { catMap[c.name] = c._id; });

    const products = [
      // Dairy
      { name: 'Full Cream Milk 1L',  description: 'Fresh full cream milk',     price: 1.99, category: catMap['Dairy & Eggs'],     stock: 50,  unit: '1L',    brand: 'FreshFarm',  tags: ['milk','dairy','fresh'],     isFeatured: true  },
      { name: 'Free Range Eggs 12pk',description: '12 free-range eggs',        price: 3.49, category: catMap['Dairy & Eggs'],     stock: 30,  unit: '12 pack',brand: 'Happy Hens', tags: ['eggs','dairy','protein'],   isFeatured: false },
      { name: 'Cheddar Cheese 500g', description: 'Aged cheddar cheese',       price: 4.99, category: catMap['Dairy & Eggs'],     stock: 25,  unit: '500g',   brand: 'Dairy Gold', tags: ['cheese','dairy'],           isFeatured: false },
      { name: 'Greek Yogurt 500g',   description: 'Creamy Greek yogurt',       price: 2.99, category: catMap['Dairy & Eggs'],     stock: 40,  unit: '500g',   brand: 'YoFresh',    tags: ['yogurt','dairy','healthy'],  isFeatured: true  },
      // Fruits
      { name: 'Bananas 1kg',         description: 'Ripe yellow bananas',       price: 1.49, category: catMap['Fruits'],           stock: 80,  unit: '1kg',    brand: 'TropiFresh', tags: ['banana','fruit','fresh'],   isFeatured: true  },
      { name: 'Red Apples 1kg',      description: 'Crisp red apples',          price: 2.49, category: catMap['Fruits'],           stock: 60,  unit: '1kg',    brand: 'OrchardBest',tags: ['apple','fruit','fresh'],    isFeatured: false },
      { name: 'Oranges 1kg',         description: 'Juicy navel oranges',       price: 2.29, category: catMap['Fruits'],           stock: 55,  unit: '1kg',    brand: 'SunCitrus',  tags: ['orange','fruit','vitamin-c'],isFeatured: false },
      // Vegetables
      { name: 'Tomatoes 500g',       description: 'Ripe vine tomatoes',        price: 1.29, category: catMap['Vegetables'],       stock: 70,  unit: '500g',   brand: 'GardenFresh',tags: ['tomato','vegetable','fresh'],isFeatured: true  },
      { name: 'Spinach 250g',        description: 'Baby spinach leaves',       price: 1.79, category: catMap['Vegetables'],       stock: 45,  unit: '250g',   brand: 'GreenLeaf',  tags: ['spinach','vegetable','healthy'],isFeatured: false},
      { name: 'Potatoes 2kg',        description: 'All-purpose potatoes',      price: 2.99, category: catMap['Vegetables'],       stock: 90,  unit: '2kg',    brand: 'EarthFarm',  tags: ['potato','vegetable'],       isFeatured: false },
      // Bakery
      { name: 'White Bread 700g',    description: 'Soft sliced white bread',   price: 1.99, category: catMap['Bakery'],           stock: 35,  unit: '700g',   brand: 'DailyBake',  tags: ['bread','bakery','wheat'],   isFeatured: true  },
      { name: 'Whole Wheat Bread',   description: 'Nutritious whole wheat',    price: 2.49, category: catMap['Bakery'],           stock: 28,  unit: '700g',   brand: 'DailyBake',  tags: ['bread','bakery','wholegrain'],isFeatured: false},
      // Beverages
      { name: 'Orange Juice 1L',     description: '100% pure orange juice',    price: 2.99, category: catMap['Beverages'],        stock: 40,  unit: '1L',     brand: 'TropiJuice', tags: ['juice','beverage','vitamin-c'],isFeatured: true },
      { name: 'Mineral Water 6pk',   description: '6 x 500ml mineral water',  price: 3.49, category: catMap['Beverages'],        stock: 60,  unit: '6 pack', brand: 'AquaPure',   tags: ['water','beverage','healthy'],isFeatured: false },
      // Cooking
      { name: 'Olive Oil 750ml',     description: 'Extra virgin olive oil',    price: 6.99, category: catMap['Cooking Essentials'],stock: 30, unit: '750ml',  brand: 'MediterraCo',tags: ['oil','cooking','healthy'],  isFeatured: true  },
      { name: 'Sunflower Oil 1L',    description: 'Pure sunflower cooking oil',price: 3.49, category: catMap['Cooking Essentials'],stock: 45, unit: '1L',     brand: 'SunGold',    tags: ['oil','cooking'],            isFeatured: false },
      // Rice & Grains
      { name: 'Basmati Rice 2kg',    description: 'Premium long-grain basmati',price: 5.99, category: catMap['Rice & Grains'],    stock: 55,  unit: '2kg',    brand: 'RoyalRice',  tags: ['rice','grain','staple'],    isFeatured: true  },
      { name: 'Rolled Oats 1kg',     description: 'Whole grain rolled oats',   price: 2.79, category: catMap['Rice & Grains'],    stock: 50,  unit: '1kg',    brand: 'OatKing',    tags: ['oats','grain','breakfast','healthy'],isFeatured: false},
    ];

    await Product.insertMany(products);
    console.log(`✅ ${categories.length} categories and ${products.length} products imported!`);

    // Create default admin user
    await User.deleteMany({ role: 'admin' });
    await User.create({
      name: 'Admin User',
      email: 'admin@grocery.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✅ Default admin created → admin@grocery.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder Error:', error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Category.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('✅ All data destroyed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

if (process.argv[2] === '--import')  importData();
if (process.argv[2] === '--destroy') destroyData();
