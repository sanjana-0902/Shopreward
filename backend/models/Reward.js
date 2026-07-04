const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  points: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'CONFIRMED'], 
    default: 'PENDING' 
  },
  reason: { type: String }, // e.g., 'Order Cashback', 'Referral Bonus'
  expiresAt: { type: Date }
}, { timestamps: true });

// Automatically set expiry 30 days from creation
rewardSchema.pre('save', function(next) {
  if (this.isNew && !this.expiresAt) {
    const expires = new Date();
    expires.setDate(expires.getDate() + 30);
    this.expiresAt = expires;
  }
  next();
});

module.exports = mongoose.model('Reward', rewardSchema);
