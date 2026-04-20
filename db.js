import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const db = {};

async function connectDB() {
  try {
    const mongodbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/urbandev';
    
    await mongoose.connect(mongodbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Connected Successfully');
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    throw error;
  }
}

// Hash password utility
export async function hashPassword(password) {
  return await bcryptjs.hash(password, 10);
}

// Compare password utility
export async function comparePassword(password, hash) {
  return await bcryptjs.compare(password, hash);
}

export { connectDB };
export default db;
