const cron = require('node-cron');
const Reward = require('../models/Reward');
const Order = require('../models/Order'); // Import the Order model

const startCronJobs = () => {
  // Run every minute for testing
  cron.schedule('* * * * *', async () => {
    try {
      // Set to 1 minute ago for testing purposes
      const oneMinuteAgo = new Date(Date.now() - 1 * 60 * 1000);
      
      // 1. Confirm Rewards
      const rewardResult = await Reward.updateMany(
        {
          status: 'PENDING',
          createdAt: { $lte: oneMinuteAgo }
        },
        {
          $set: { status: 'CONFIRMED' }
        }
      );
      
      if (rewardResult.modifiedCount > 0) {
        console.log(`Cron: Confirmed ${rewardResult.modifiedCount} pending rewards (Testing Mode).`);
      }

      // 2. Confirm Orders
      const orderResult = await Order.updateMany(
        {
          status: 'PENDING',
          createdAt: { $lte: oneMinuteAgo }
        },
        {
          $set: { status: 'CONFIRMED' }
        }
      );

      if (orderResult.modifiedCount > 0) {
        console.log(`Cron: Confirmed ${orderResult.modifiedCount} pending orders (Testing Mode).`);
      }
      
    } catch (error) {
      console.error('Error in confirmation cron job:', error);
    }
  });
};

module.exports = { startCronJobs };
