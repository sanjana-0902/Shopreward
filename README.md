# ShopReward E-Commerce Platform

A robust MERN stack application featuring a tiered reward engine, referral system, and atomic stock management.

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)

### 2. Backend Setup
```bash
cd backend
npm install
```

Ensure you have a `.env` file populated. Use `.env.example` as a template:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopreward
JWT_SECRET=your_super_secret_jwt_key
```

Seed the database with initial products (at least 8 products across 3 categories including Electronics):
```bash
node seed.js
```

Start the backend development server:
```bash
npm run dev
# or
node server.js
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

## Sample API Calls

### Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
-H "Content-Type: application/json" \
-d '{"name": "Alice", "email": "alice@test.com", "password": "password123", "referralCode": ""}'
```

### Get Public Products
```bash
curl http://localhost:5000/api/products
```

### Place an Order
```bash
curl -X POST http://localhost:5000/api/orders \
-H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
-H "Content-Type: application/json" \
-d '{"items": [{"productId": "<PRODUCT_ID>", "quantity": 1}]}'
```
