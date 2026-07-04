require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const connectDB = require('./config/db');

const products = [
  { name: 'Smartphone', price: 15000, category: 'Electronics', stock: 50 },
  { name: 'Laptop', price: 45000, category: 'Electronics', stock: 30 },
  { name: 'Headphones', price: 2000, category: 'Electronics', stock: 100 },
  { name: 'T-Shirt', price: 800, category: 'Clothing', stock: 200 },
  { name: 'Jeans', price: 1200, category: 'Clothing', stock: 150 },
  { name: 'Sneakers', price: 3000, category: 'Clothing', stock: 80 },
  { name: 'Coffee Maker', price: 4000, category: 'Home', stock: 40 },
  { name: 'Blender', price: 2500, category: 'Home', stock: 60 },
];

const importData = async () => {
  try {
    await connectDB();
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
