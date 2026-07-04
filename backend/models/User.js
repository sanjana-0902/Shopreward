const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  walletBalance: { type: Number, default: 0 },
  rewardPoints: { type: Number, default: 0 },
  tier: { 
    type: String, 
    enum: ['SILVER', 'GOLD', 'PLATINUM'], 
    default: 'SILVER' 
  },
  lifetimeSpend: { type: Number, default: 0 },
  referralCode: { type: String, unique: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  hasPlacedFirstOrder: { type: Boolean, default: false },
  isReferralDisqualified: { type: Boolean, default: false }
}, { timestamps: true });

// Pre-save hook to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Method to verify password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to update tier
userSchema.methods.updateTier = function() {
  if (this.lifetimeSpend > 20000) {
    this.tier = 'PLATINUM';
  } else if (this.lifetimeSpend >= 5000) {
    this.tier = 'GOLD';
  } else {
    this.tier = 'SILVER';
  }
};

module.exports = mongoose.model('User', userSchema);
