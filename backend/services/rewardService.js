const Reward = require('../models/Reward');
const User = require('../models/User');

const calculateOrderReward = async (order, user) => {
  // 1. Eligibility Check
  if (order.totalAmount < 500) {
    return 0; // No cashback
  }

  // 2. Base Cashback
  let cashback = order.totalAmount * 0.05;

  // 3. Tier Multiplier
  if (user.tier === 'PLATINUM') {
    cashback *= 2;
  } else if (user.tier === 'GOLD') {
    cashback *= 1.5;
  }

  // 4. Electronics Bonus
  const hasElectronics = order.items.some(item => item.category === 'Electronics');
  if (hasElectronics) {
    cashback += 50;
  }

  // 5. Same-Category Bonus
  if (order.items.length > 0) {
    const firstCategory = order.items[0].category;
    const allSameCategory = order.items.every(item => item.category === firstCategory);
    if (allSameCategory) {
      cashback += order.totalAmount * 0.10;
    }
  }

  // Create Reward document
  if (cashback > 0) {
    await Reward.create({
      user: user._id,
      order: order._id,
      points: Math.round(cashback),
      status: 'PENDING',
      reason: 'Order Cashback'
    });
  }

  return Math.round(cashback);
};

const handleReferralBonus = async (user, orderAmount) => {
  if (user.isReferralDisqualified || user.hasPlacedFirstOrder) {
    return;
  }

  if (orderAmount < 300) {
    // Permanently disqualify
    user.isReferralDisqualified = true;
    await user.save();
    return;
  }

  if (user.referredBy) {
    // Referrer gets Rs.100
    await Reward.create({
      user: user.referredBy,
      points: 100,
      status: 'PENDING',
      reason: 'Referral Bonus (Referrer)'
    });

    // Referred gets Rs.50
    await Reward.create({
      user: user._id,
      points: 50,
      status: 'PENDING',
      reason: 'Referral Bonus (Referred)'
    });
  }

  user.hasPlacedFirstOrder = true;
  await user.save();
};

module.exports = { calculateOrderReward, handleReferralBonus };
