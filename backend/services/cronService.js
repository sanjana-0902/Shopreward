const cron = require('node-cron');
const Reward = require('../models/Reward');
const Order = require('../models/Order');

const startCronJobs = () => {
  // Run every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      // 1. Confirm Rewards older than 24 hours
      const rewardResult = await Reward.updateMany(
        {
          status: 'PENDING',
          createdAt: { $lte: twentyFourHoursAgo }
        },
        {
          $set: { status: 'CONFIRMED' }
        }
      );

      if (rewardResult.modifiedCount > 0) {
        console.log(`Cron: Confirmed ${rewardResult.modifiedCount} pending rewards.`);
      }

      // 2. Confirm Orders older than 24 hours
      const orderResult = await Order.updateMany(
        {
          status: 'PENDING',
          createdAt: { $lte: twentyFourHoursAgo }
        },
        {
          $set: { status: 'CONFIRMED' }
        }
      );

      if (orderResult.modifiedCount > 0) {
        console.log(`Cron: Confirmed ${orderResult.modifiedCount} pending orders.`);
      }

    } catch (error) {
      console.error('Error in confirmation cron job:', error);
    }
  });
};

module.exports = { startCronJobs };
