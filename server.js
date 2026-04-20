import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import { config } from './config.js';
import seedDatabase from './scripts/seed.js';

// Routes
import authRoutes from './routes/auth.js';
import citizenRoutes from './routes/citizen.js';
import authorityRoutes from './routes/authority.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/citizen', citizenRoutes);
app.use('/api/authority', authorityRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Start server
async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();

    // Seed database (optional - remove this in production)
    if (process.env.SEED_DB === 'true') {
      console.log('🌱 Seeding database...');
      await seedDatabase();
    }

    app.listen(config.port, () => {
      console.log(`\n✅ Server running on port ${config.port}`);
      console.log(`🔗 Backend URL: http://localhost:${config.port}`);
      console.log(`📡 Frontend URL: ${config.frontendUrl}`);
      console.log(`🌍 Environment: ${config.nodeEnv}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
