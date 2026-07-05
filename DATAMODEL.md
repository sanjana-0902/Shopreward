# Data Model

The application utilizes MongoDB with Mongoose for data modeling. The database is normalized into four core collections: **Users**, **Products**, **Orders**, and **Rewards**.

## 1. User Collection
The core of the application's auth and referral logic.
- **name, email, password**: Basic user profile and authentication credentials.
- **tier**: Enum (`SILVER`, `GOLD`, `PLATINUM`). Automatically updated based on `lifetimeSpend`.
- **lifetimeSpend**: Cumulative amount spent across all non-cancelled orders.
- **walletBalance / rewardPoints**: Default schema fields (mostly replaced by dynamic calculation for expiry).
- **Referral Fields**: 
  - `referralCode`: The user's unique string for sharing.
  - `referredBy`: ObjectId pointing to the person who invited them.
  - `hasPlacedFirstOrder`: Tracks if they've met the referral condition.
  - `isReferralDisqualified`: Tracks if their first order disqualified them (< Rs.300).

## 2. Product Collection
A simple catalog for the e-commerce store.
- **name**: Name of the product.
- **price**: Base price.
- **category**: E.g., 'Electronics', 'Clothing'. Used extensively in reward calculations.
- **stock**: Integer representing available inventory. Mutated atomically during order placement/cancellation.

## 3. Order Collection
Records user purchases and snapshot data.
- **user**: ObjectId referencing the purchaser.
- **items**: Array of subdocuments containing the `productId`, purchased `quantity`, `category`, and the `priceAtPurchase` (to prevent historical totals from altering if product prices change later).
- **totalAmount**: The cached sum of the order.
- **status**: Enum (`PENDING`, `CONFIRMED`, `CANCELLED`). 

## 4. Reward Collection
Handles both cashback from orders and referral bonuses.
- **user**: ObjectId of the user receiving the points.
- **order**: Optional ObjectId. Populated if the points came from an order cashback. Empty for referral bonuses.
- **points**: Integer amount of points rewarded.
- **status**: `PENDING` (locked) or `CONFIRMED` (available in wallet). Transitioned by a cron job after 24 hours.
- **reason**: Descriptive string (e.g., "Order Cashback", "Referral Bonus (Referrer)").
- **expiresAt**: Date field automatically set to 30 days after creation.
