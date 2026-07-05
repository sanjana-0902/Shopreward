const User = require('../models/User');
const jwt = require('jsonwebtoken');
const generateReferralCode = require('../utils/generateReferralCode');
const Reward = require('../models/Reward');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, referralCode } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    let referredBy = null;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode });
      if (referrer) referredBy = referrer._id;
    }

    const user = await User.create({
      name,
      email,
      password,
      referralCode: generateReferralCode(),
      referredBy
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      referralCode: user.referralCode,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('referredBy', 'name email');
    
    // Filter out expired points for wallet balance
    const rewards = await Reward.find({ user: user._id, status: 'CONFIRMED' });
    const activePoints = rewards
      .filter(r => r.expiresAt > new Date())
      .reduce((acc, r) => acc + r.points, 0);
      
    const referredUsers = await User.find({ referredBy: user._id })
      .select('name email hasPlacedFirstOrder isReferralDisqualified createdAt');
    
    res.json({ ...user.toObject(), walletBalance: activePoints, referredUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getMe };
