const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { calculateOrderReward, handleReferralBonus } = require('../services/rewardService');
const { sendOrderConfirmation } = require('../services/emailService');
const Reward = require('../models/Reward');

const placeOrder = async (req, res) => {
  try {
    const { items } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (let item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }
      
      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        priceAtPurchase: product.price,
        category: product.category
      });
      totalAmount += product.price * item.quantity;
    }

    // Atomic stock deduction
    for (let item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        // Very basic rollback logic can be added here
        return res.status(400).json({ message: `Insufficient stock for product ${item.productId}` });
      }
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      status: 'PENDING' // Orders start as PENDING
    });

    const user = await User.findById(req.user._id);

    // Calculate Rewards
    await calculateOrderReward(order, user);

    // Referral System Logic
    await handleReferralBonus(user, totalAmount);

    // Update Tier
    user.lifetimeSpend += totalAmount;
    user.updateTier();
    await user.save();

    // Async Email
    sendOrderConfirmation(user, order);

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate('items.productId');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status !== 'PENDING') {
      return res.status(400).json({ message: 'Can only cancel PENDING orders' });
    }

    order.status = 'CANCELLED';
    await order.save();

    // Restore stock
    for (let item of order.items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
    }
    
    // Optionally void rewards
    await Reward.deleteMany({ order: order._id, status: 'PENDING' });

    res.json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { placeOrder, getMyOrders, getOrderById, cancelOrder };
