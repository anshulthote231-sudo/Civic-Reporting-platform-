import express from 'express';
import User from '../models/User.js';
import { hashPassword, comparePassword } from '../db.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

// Debug: Get all users (remove in production)
router.get('/debug/users', async (req, res) => {
  try {
    const users = await User.find({}, '-password');
    console.log('📋 All users in DB:', users.length);
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// Debug: Create demo user
router.post('/debug/create-demo-user', async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: 'citizen@urbandev.com' });
    if (existingUser) {
      return res.json({ message: 'Demo user already exists', user: existingUser });
    }

    const hashedPassword = await hashPassword('password123');
    const user = new User({
      name: 'John Citizen',
      email: 'citizen@urbandev.com',
      password: hashedPassword,
      role: 'citizen',
    });

    await user.save();
    console.log('✅ Demo user created:', user._id);
    res.json({ message: 'Demo user created successfully', user });
  } catch (error) {
    console.error('❌ Error creating demo user:', error);
    res.status(500).json({ message: 'Failed to create demo user', error: error.message });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = await hashPassword(password);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await user.save();

    const token = generateToken(user._id.toString(), user.email, user.role);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id.toString(), user.email, user.role);

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        areaCode: user.areaCode,
        department: user.department,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// Get profile
router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Decode and verify token
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        areaCode: user.areaCode,
        department: user.department,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get profile', error: error.message });
  }
});

export default router;
