import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function generateToken(userId, email, role) {
  return jwt.sign(
    { userId, email, role },
    config.jwtSecret,
    { expiresIn: config.jwtExpire }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (error) {
    return null;
  }
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }

  req.user = decoded;
  next();
}

export function authorizeCitizen(req, res, next) {
  if (req.user.role !== 'citizen') {
    return res.status(403).json({ message: 'Citizen access required' });
  }
  next();
}

export function authorizeAuthority(req, res, next) {
  if (req.user.role !== 'authority') {
    return res.status(403).json({ message: 'Authority access required' });
  }
  next();
}
