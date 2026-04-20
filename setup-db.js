#!/usr/bin/env node
import mongoose from 'mongoose';
import User from './models/User.js';
import Report from './models/Report.js';
import { hashPassword } from './db.js';

const MONGODB_URI = 'mongodb://localhost:27017/DECODED-PCCOE';

async function setupDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🗑️  Clearing existing users and reports...');
    await User.deleteMany({});
    await Report.deleteMany({});
    console.log('✅ Cleared\n');

    // Create demo users
    console.log('👤 Creating demo users...');
    const hashedPassword = await hashPassword('password123');

    const citizen1 = new User({
      name: 'John Citizen',
      email: 'citizen@urbandev.com',
      password: hashedPassword,
      role: 'citizen',
    });
    await citizen1.save();
    console.log('✅ Created citizen1:', citizen1._id);

    const citizen2 = new User({
      name: 'Sarah Citizen',
      email: 'citizen2@urbandev.com',
      password: hashedPassword,
      role: 'citizen',
    });
    await citizen2.save();
    console.log('✅ Created citizen2:', citizen2._id);

    const authority1 = new User({
      name: 'Authority Officer',
      email: 'authority@urbandev.com',
      password: hashedPassword,
      role: 'authority',
      areaCode: 'AREA-001',
      department: 'Urban Development',
    });
    await authority1.save();
    console.log('✅ Created authority1:', authority1._id);

    const authority2 = new User({
      name: 'Admin Authority',
      email: 'admin@urbandev.com',
      password: hashedPassword,
      role: 'authority',
      areaCode: 'AREA-002',
      department: 'Climate Action',
    });
    await authority2.save();
    console.log('✅ Created authority2:', authority2._id);

    // Create sample reports
    console.log('\n📝 Creating sample reports...');

    const reports = [
      {
        title: 'Severe Flooding on Main Street',
        description: 'Heavy rainfall caused severe flooding on Main Street affecting 50+ residents. Water is blocking traffic and affecting local businesses.',
        category: 'flooding',
        severity: 'critical',
        location: 'Downtown, Ward 5',
        coordinates: {
          latitude: 40.7128,
          longitude: -74.006,
          address: 'Main Street, Downtown',
          accuracy: 15,
        },
        citizenId: citizen1._id,
        mediaUrls: {
          images: [
            'https://via.placeholder.com/400x300?text=Flooding+Image+1',
            'https://via.placeholder.com/400x300?text=Flooding+Image+2',
          ],
          videos: [],
        },
        status: 'In Progress',
      },
      {
        title: 'Water Pollution in River Zone',
        description: 'Unusual discoloration and odor detected in river water. Possible industrial waste contamination. Local wildlife showing signs of distress.',
        category: 'pollution',
        severity: 'high',
        location: 'River Zone B',
        coordinates: {
          latitude: 40.715,
          longitude: -74.01,
          address: 'River Zone',
          accuracy: 25,
        },
        citizenId: citizen2._id,
        mediaUrls: {
          images: [
            'https://via.placeholder.com/400x300?text=Pollution+Image+1',
          ],
          videos: [],
        },
        status: 'Verified',
      },
      {
        title: 'Garbage Accumulation',
        description: 'Garbage accumulation in residential area due to missed collections. Health hazard for residents.',
        category: 'waste',
        severity: 'medium',
        location: 'Central District',
        coordinates: {
          latitude: 40.72,
          longitude: -73.99,
          address: 'Central District',
          accuracy: 20,
        },
        citizenId: citizen1._id,
        mediaUrls: {
          images: [
            'https://via.placeholder.com/400x300?text=Waste+Image+1',
            'https://via.placeholder.com/400x300?text=Waste+Image+2',
            'https://via.placeholder.com/400x300?text=Waste+Image+3',
          ],
          videos: [],
        },
        status: 'Pending Review',
      },
    ];

    for (const reportData of reports) {
      const report = new Report(reportData);
      await report.save();
      console.log('✅ Created report:', report._id, '-', report.title);
    }

    console.log('\n✨ Database setup complete!');
    console.log('\n📊 Summary:');
    console.log('   Users: 4 (2 citizens, 2 authorities)');
    console.log('   Reports: 3');
    console.log('\n🔐 Demo Credentials:');
    console.log('   Citizen 1: citizen@urbandev.com / password123');
    console.log('   Citizen 2: citizen2@urbandev.com / password123');
    console.log('   Authority 1: authority@urbandev.com / password123');
    console.log('   Authority 2: admin@urbandev.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setupDatabase();
