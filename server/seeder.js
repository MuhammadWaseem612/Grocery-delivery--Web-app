/**
 * seeder.js — Database Seeder
 * ============================
 * Populates the database with:
 *  - 1 admin account
 *  - 2 test user accounts
 *  - 10 categories
 *  - 50 grocery products
 *
 * Usage:
 *   node seeder.js --import    → Seeds the database
 *   node seeder.js --destroy   → Clears all data
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const bcrypt   = require('bcryptjs');

dotenv.config();

// Import all models
const User         = require('./models/User');
const Category     = require('./models/Category');
const Product      = require('./models/Product');
const Order        = require('./models/Order');
const Cart         = require('./models/Cart');
const UserBehavior = require('./models/UserBehavior');

// ── Sample Categories ──────────────────────────────────────────────────────
const categories = [
  { name: 'Fruits & Vegetables', description: 'Fresh farm produce',       sortOrder: 1, image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400' },
  { name: 'Dairy & Eggs',        description: 'Milk, cheese, yogurt',      sortOrder: 2, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400' },
  { name: 'Bakery',              description: 'Breads, cakes, pastries',   sortOrder: 3, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400' },
  { name: 'Meat & Seafood',      description: 'Fresh cuts and seafood',    sortOrder: 4, image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=400' },
  { name: 'Beverages',           description: 'Juice, water, soft drinks', sortOrder: 5, image: 'https://images.unsplash.com/photo-1543253687-c931c8e01820?w=400' },
  { name: 'Snacks & Confectionery', description: 'Chips, candy, cookies',  sortOrder: 6, image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400' },
  { name: 'Pantry & Dry Goods',  description: 'Rice, pasta, cereals',      sortOrder: 7, image: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400' },
  { name: 'Frozen Foods',        description: 'Frozen meals and veggies',  sortOrder: 8, image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400' },
  { name: 'Personal Care',       description: 'Hygiene and beauty',        sortOrder: 9, image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400' },
  { name: 'Household',           description: 'Cleaning and supplies',     sortOrder: 10, image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400' }
];

// ── Sample Products (will be mapped to category IDs after category creation) ──
const getProducts = (catMap) => [
  // Fruits & Vegetables
  { name: 'Organic Bananas',       category: catMap['Fruits & Vegetables'], price: 1.49, originalPrice: 1.99, unit: '1 bunch',   stock: 150, isFeatured: true,  tags: ['organic','fruit','breakfast','potassium'],           images: ['https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400'] },
  { name: 'Red Apples',            category: catMap['Fruits & Vegetables'], price: 2.99, unit: '1kg',         stock: 100, isFeatured: false, tags: ['fruit','fresh','vitamin-c'],                              images: ['https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400'] },
  { name: 'Baby Spinach',          category: catMap['Fruits & Vegetables'], price: 3.49, unit: '200g bag',    stock: 80,  isFeatured: false, tags: ['vegetable','organic','salad','iron'],                     images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400'] },
  { name: 'Cherry Tomatoes',       category: catMap['Fruits & Vegetables'], price: 2.99, unit: '500g',        stock: 120, isFeatured: true,  tags: ['vegetable','salad','fresh','lycopene'],                   images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400'] },
  { name: 'Avocados',              category: catMap['Fruits & Vegetables'], price: 1.99, unit: 'each',        stock: 90,  isFeatured: true,  tags: ['fruit','healthy-fat','breakfast','guacamole'],            images: ['https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?w=400'] },
  { name: 'Broccoli Crown',        category: catMap['Fruits & Vegetables'], price: 2.49, unit: 'each',        stock: 70,  isFeatured: false, tags: ['vegetable','vitamin-c','fiber'],                          images: ['https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400'] },

  // Dairy & Eggs
  { name: 'Whole Milk',            category: catMap['Dairy & Eggs'],        price: 3.99, unit: '1L carton',   stock: 200, isFeatured: true,  tags: ['dairy','breakfast','calcium','protein'],                  images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400'] },
  { name: 'Free Range Eggs',       category: catMap['Dairy & Eggs'],        price: 5.49, unit: 'dozen',       stock: 150, isFeatured: true,  tags: ['protein','breakfast','baking','eggs'],                    images: ['https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400'] },
  { name: 'Greek Yogurt',          category: catMap['Dairy & Eggs'],        price: 4.99, unit: '500g',        stock: 100, isFeatured: false, tags: ['dairy','probiotic','breakfast','protein'],                images: ['https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400'] },
  { name: 'Cheddar Cheese',        category: catMap['Dairy & Eggs'],        price: 6.99, unit: '400g block',  stock: 80,  isFeatured: false, tags: ['dairy','cheese','calcium','sandwich'],                    images: ['https://images.unsplash.com/photo-1452195100486-9cc805987862?w=400'] },
  { name: 'Butter',                category: catMap['Dairy & Eggs'],        price: 3.49, unit: '250g',        stock: 120, isFeatured: false, tags: ['dairy','baking','cooking','fat'],                         images: ['https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400'] },

  // Bakery
  { name: 'Sourdough Bread',       category: catMap['Bakery'],              price: 4.99, unit: 'loaf',        stock: 60,  isFeatured: true,  tags: ['bread','breakfast','artisan','fermented'],                images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400'] },
  { name: 'Whole Wheat Bread',     category: catMap['Bakery'],              price: 3.49, unit: 'loaf',        stock: 80,  isFeatured: false, tags: ['bread','whole-grain','fiber','breakfast'],                images: ['https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=400'] },
  { name: 'Croissants',            category: catMap['Bakery'],              price: 5.99, unit: 'pack of 4',   stock: 50,  isFeatured: true,  tags: ['pastry','breakfast','french','butter'],                   images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400'] },
  { name: 'Bagels',                category: catMap['Bakery'],              price: 3.99, unit: 'pack of 6',   stock: 70,  isFeatured: false, tags: ['bread','breakfast','sandwich'],                           images: ['https://images.unsplash.com/photo-1592985684811-6c0f98adb014?w=400'] },

  // Meat & Seafood
  { name: 'Chicken Breast',        category: catMap['Meat & Seafood'],      price: 7.99, unit: '500g',        stock: 100, isFeatured: true,  tags: ['protein','lean','grilling','low-fat'],                    images: ['https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400'] },
  { name: 'Salmon Fillet',         category: catMap['Meat & Seafood'],      price: 12.99, unit: '400g',       stock: 60,  isFeatured: true,  tags: ['seafood','omega-3','healthy','grilling'],                 images: ['https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=400'] },
  { name: 'Ground Beef',           category: catMap['Meat & Seafood'],      price: 8.99, unit: '500g',        stock: 80,  isFeatured: false, tags: ['beef','protein','cooking','burger'],                      images: ['https://images.unsplash.com/photo-1602473521529-7b16a99038c2?w=400'] },

  // Beverages
  { name: 'Orange Juice',          category: catMap['Beverages'],           price: 4.49, unit: '1L carton',   stock: 150, isFeatured: true,  tags: ['juice','vitamin-c','breakfast','fruit'],                  images: ['https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400'] },
  { name: 'Sparkling Water',       category: catMap['Beverages'],           price: 1.99, unit: '1L bottle',   stock: 200, isFeatured: false, tags: ['water','hydration','zero-calorie'],                       images: ['https://images.unsplash.com/photo-1564419320461-6870880221ad?w=400'] },
  { name: 'Green Tea',             category: catMap['Beverages'],           price: 5.99, unit: '20 bags',     stock: 120, isFeatured: false, tags: ['tea','antioxidant','healthy','hot-drink'],                images: ['https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'] },
  { name: 'Cold Brew Coffee',      category: catMap['Beverages'],           price: 6.99, unit: '500ml bottle',stock: 90,  isFeatured: true,  tags: ['coffee','caffeine','cold','morning'],                     images: ['https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400'] },
  { name: 'Coconut Water',         category: catMap['Beverages'],           price: 2.99, unit: '330ml can',   stock: 150, isFeatured: false, tags: ['electrolytes','hydration','tropical','healthy'],          images: ['https://images.unsplash.com/photo-1559181567-c3190bfbf5ec?w=400'] },

  // Snacks
  { name: 'Almonds',               category: catMap['Snacks & Confectionery'], price: 8.99, unit: '200g bag', stock: 100, isFeatured: true, tags: ['nuts','protein','healthy-snack','vitamin-e'],             images: ['https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=400'] },
  { name: 'Dark Chocolate',        category: catMap['Snacks & Confectionery'], price: 3.99, unit: '100g bar', stock: 120, isFeatured: false, tags: ['chocolate','antioxidant','dessert'],                      images: ['https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=400'] },
  { name: 'Rice Crackers',         category: catMap['Snacks & Confectionery'], price: 2.49, unit: '200g',    stock: 80,  isFeatured: false, tags: ['snack','gluten-free','light','crispy'],                   images: ['https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400'] },

  // Pantry
  { name: 'Basmati Rice',          category: catMap['Pantry & Dry Goods'],  price: 6.99, unit: '1kg',         stock: 200, isFeatured: false, tags: ['rice','grain','cooking','staple'],                        images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400'] },
  { name: 'Pasta Spaghetti',       category: catMap['Pantry & Dry Goods'],  price: 2.49, unit: '500g',        stock: 180, isFeatured: false, tags: ['pasta','italian','cooking','carbs'],                      images: ['https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400'] },
  { name: 'Olive Oil',             category: catMap['Pantry & Dry Goods'],  price: 9.99, unit: '500ml bottle',stock: 100, isFeatured: true,  tags: ['oil','cooking','mediterranean','healthy-fat'],            images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400'] },
  { name: 'Rolled Oats',           category: catMap['Pantry & Dry Goods'],  price: 3.99, unit: '1kg',         stock: 150, isFeatured: false, tags: ['grain','breakfast','fiber','oatmeal'],                    images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400'] },
  { name: 'Canned Chickpeas',      category: catMap['Pantry & Dry Goods'],  price: 1.99, unit: '400g can',    stock: 200, isFeatured: false, tags: ['legume','protein','vegan','pantry'],                      images: ['https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=400'] },
  { name: 'Tomato Sauce',          category: catMap['Pantry & Dry Goods'],  price: 3.49, unit: '500g jar',    stock: 160, isFeatured: false, tags: ['sauce','pasta','cooking','italian'],                      images: ['https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=400'] },
  { name: 'Honey',                 category: catMap['Pantry & Dry Goods'],  price: 7.99, unit: '500g jar',    stock: 90,  isFeatured: true,  tags: ['sweetener','natural','tea','breakfast'],                  images: ['https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400'] },

  // Frozen
  { name: 'Frozen Peas',           category: catMap['Frozen Foods'],        price: 2.99, unit: '500g bag',    stock: 120, isFeatured: false, tags: ['vegetable','frozen','fiber','convenient'],                images: ['https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400'] },
  { name: 'Frozen Pizza',          category: catMap['Frozen Foods'],        price: 6.99, unit: 'each',        stock: 80,  isFeatured: true,  tags: ['pizza','convenient','dinner','italian'],                  images: ['https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400'] },
  { name: 'Ice Cream Vanilla',     category: catMap['Frozen Foods'],        price: 5.99, unit: '500ml tub',   stock: 100, isFeatured: true,  tags: ['dessert','sweet','ice-cream','frozen'],                   images: ['https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400'] },

  // Personal Care
  { name: 'Shampoo',               category: catMap['Personal Care'],       price: 7.99, unit: '400ml bottle',stock: 80,  isFeatured: false, tags: ['hair-care','personal-care','hygiene'],                    images: ['https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400'] },
  { name: 'Toothpaste',            category: catMap['Personal Care'],       price: 3.99, unit: '100ml',       stock: 120, isFeatured: false, tags: ['dental','hygiene','personal-care'],                       images: ['https://images.unsplash.com/photo-1559591937-90e68f6d7cf1?w=400'] },
  { name: 'Hand Wash',             category: catMap['Personal Care'],       price: 4.49, unit: '300ml pump',  stock: 100, isFeatured: false, tags: ['hygiene','soap','antibacterial','personal-care'],         images: ['https://images.unsplash.com/photo-1584556812952-905ffd0c611a?w=400'] },

  // Household
  { name: 'Dish Soap',             category: catMap['Household'],           price: 2.99, unit: '500ml bottle',stock: 150, isFeatured: false, tags: ['cleaning','kitchen','household','dishes'],                images: ['https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400'] },
  { name: 'Paper Towels',          category: catMap['Household'],           price: 5.99, unit: 'pack of 3',   stock: 100, isFeatured: false, tags: ['household','cleaning','kitchen'],                         images: ['https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400'] },
  { name: 'Laundry Detergent',     category: catMap['Household'],           price: 11.99, unit: '1.5L',       stock: 80,  isFeatured: true,  tags: ['laundry','cleaning','household'],                         images: ['https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400'] }
];

// ── Seeder Functions ───────────────────────────────────────────────────────
const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');

    // Clear existing data
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
      UserBehavior.deleteMany()
    ]);
    console.log('🗑️  Existing data cleared');

    // ── Create admin and test users ────────────────────────────────────
    const adminPassword = await bcrypt.hash('admin123', 12);
    const userPassword  = await bcrypt.hash('user123', 12);

    await User.insertMany([
      {
        name:     'Admin User',
        email:    'admin@grocery.com',
        password: adminPassword,
        role:     'admin',
        phone:    '+1-555-0100',
        isActive: true
      },
      {
        name:     'John Smith',
        email:    'john@example.com',
        password: userPassword,
        role:     'user',
        phone:    '+1-555-0101',
        addresses: [{
          label:   'Home',
          street:  '123 Main Street',
          city:    'New York',
          zipCode: '10001',
          coordinates: { lat: 40.7128, lng: -74.0060 },
          isDefault: true
        }]
      },
      {
        name:     'Jane Doe',
        email:    'jane@example.com',
        password: userPassword,
        role:     'user',
        phone:    '+1-555-0102',
        isActive: true
      }
    ]);
    console.log('👤 Users created (admin@grocery.com / admin123)');

    // ── Create categories ──────────────────────────────────────────────
    const createdCategories = await Category.insertMany(categories);

    // Build name → _id map for product creation
    const catMap = {};
    createdCategories.forEach(cat => { catMap[cat.name] = cat._id; });
    console.log(`📂 ${createdCategories.length} categories created`);

    // ── Create products ────────────────────────────────────────────────
    const products = getProducts(catMap);
    const createdProducts = await Product.insertMany(products);
    console.log(`🛒 ${createdProducts.length} products created`);

    console.log('\n✅ Database seeded successfully!');
    console.log('──────────────────────────────────────');
    console.log('🔑 Admin:  admin@grocery.com / admin123');
    console.log('👤 User 1: john@example.com  / user123');
    console.log('👤 User 2: jane@example.com  / user123');
    console.log('──────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder error:', error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
      UserBehavior.deleteMany()
    ]);
    console.log('🗑️  All data destroyed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

// ── CLI Arguments ──────────────────────────────────────────────────────────
if (process.argv[2] === '--import') {
  importData();
} else if (process.argv[2] === '--destroy') {
  destroyData();
} else {
  console.log('Usage: node seeder.js --import | --destroy');
  process.exit(0);
}
