import User from '../models/User.js';
import Report from '../models/Report.js';
import { hashPassword } from '../db.js';

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Only clear users and reports, not DigitalTwin and Heatmap
    await User.deleteMany({});
    await Report.deleteMany({});
    console.log('🗑️  Cleared existing user and report data');

    const hashedPassword = await hashPassword('password123');

    // Create demo users
    const users = await User.insertMany([
      {
        name: 'John Citizen',
        email: 'citizen@urbandev.com',
        password: hashedPassword,
        role: 'citizen',
      },
      {
        name: 'Sarah Citizen',
        email: 'citizen2@urbandev.com',
        password: hashedPassword,
        role: 'citizen',
      },
      {
        name: 'Authority Officer',
        email: 'authority@urbandev.com',
        password: hashedPassword,
        role: 'authority',
        areaCode: 'AREA-001',
        department: 'Urban Development',
      },
      {
        name: 'Admin Authority',
        email: 'admin@urbandev.com',
        password: hashedPassword,
        role: 'authority',
        areaCode: 'AREA-002',
        department: 'Climate Action',
      },
    ]);
    console.log('✅ Created 4 demo users');

    // Create sample reports
    const reports = await Report.insertMany([
      {
        title: 'Severe Flooding on Main Street',
        description: 'Heavy rainfall caused severe flooding on Main Street affecting 50+ residents. Immediate action needed for drainage system repair.',
        category: 'flooding',
        severity: 'critical',
        location: 'Downtown, Ward 5',
        coordinates: { latitude: 40.7128, longitude: -74.006 },
        citizenId: users[0]._id,
        status: 'In Progress',
        mediaUrls: {
          images: ['/uploads/flood1.jpg', '/uploads/flood2.jpg'],
          videos: [],
        },
      },
      {
        title: 'Water Pollution in River Zone',
        description: 'Unusual discoloration and odor detected in river water quality. Testing shows elevated contamination levels.',
        category: 'pollution',
        severity: 'high',
        location: 'River Zone B',
        coordinates: { latitude: 40.715, longitude: -74.01 },
        citizenId: users[1]._id,
        status: 'Verified',
        mediaUrls: {
          images: ['/uploads/pollution1.jpg'],
          videos: [],
        },
      },
      {
        title: 'Waste Management Issue',
        description: 'Garbage accumulation in residential area due to missed collections for 2 weeks.',
        category: 'waste',
        severity: 'medium',
        location: 'Central District',
        coordinates: { latitude: 40.72, longitude: -73.99 },
        citizenId: users[0]._id,
        status: 'Pending Review',
        mediaUrls: {
          images: [],
          videos: [],
        },
      },
      {
        title: 'Damaged Infrastructure - Road Collapse',
        description: 'Major pothole on Commerce Street causing vehicle damage. Immediate repair needed for public safety.',
        category: 'infrastructure',
        severity: 'high',
        location: 'Commerce Street',
        coordinates: { latitude: 40.73, longitude: -73.98 },
        citizenId: users[1]._id,
        status: 'In Progress',
        mediaUrls: {
          images: [],
          videos: [],
        },
      },
    ]);
    console.log('✅ Created 4 sample reports');

    console.log('\n✨ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: 4 (2 citizens, 2 authority)`);
    console.log(`   - Reports: 4`);
    console.log('\n🔑 Demo Credentials:');
    console.log('   Citizens:');
    console.log('   - citizen@urbandev.com / password123');
    console.log('   - citizen2@urbandev.com / password123');
    console.log('   Authority:');
    console.log('   - authority@urbandev.com / password123');
    console.log('   - admin@urbandev.com / password123\n');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    throw error;
  }
}

export default seedDatabase;
