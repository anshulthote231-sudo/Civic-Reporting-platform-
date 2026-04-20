import express from 'express';
import Report from '../models/Report.js';
import DigitalTwin from '../models/DigitalTwin.js';
import Heatmap from '../models/Heatmap.js';
import { authenticateToken, authorizeCitizen } from '../middleware/auth.js';

const router = express.Router();

// Get citizen dashboard
router.get('/dashboard', authenticateToken, authorizeCitizen, async (req, res) => {
  try {
    const userId = req.user.userId;

    const userReports = await Report.find({ citizenId: userId });
    const totalReports = userReports.length;
    const resolvedReports = userReports.filter(r => r.status === 'Resolved').length;
    const pendingReports = userReports.filter(r => r.status === 'Pending Review').length;

    const cities = await DigitalTwin.find().limit(3);

    res.json({
      stats: {
        totalReports,
        resolvedReports,
        pendingReports,
        inProgress: totalReports - resolvedReports - pendingReports,
      },
      recentReports: userReports.slice(0, 5),
      cities,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard', error: error.message });
  }
});

// Create report
router.post('/reports', authenticateToken, authorizeCitizen, async (req, res) => {
  try {
    const { title, description, category, severity, location, coordinates, mediaUrls } = req.body;
    const userId = req.user.userId;

    console.log('\n📝 NEW REPORT SUBMISSION:');
    console.log('═════════════════════════');
    console.log(`  User ID: ${userId}`);
    console.log(`  Title: ${title}`);
    console.log(`  Category: ${category}`);
    console.log(`  Severity: ${severity}`);
    console.log(`  Description: ${description}`);
    console.log(`  Location: ${location}`);
    console.log(`  📍 Coordinates:`);
    console.log(`     - Latitude: ${coordinates?.latitude}`);
    console.log(`     - Longitude: ${coordinates?.longitude}`);
    console.log(`     - Address: ${coordinates?.address}`);
    console.log(`     - Accuracy: ${coordinates?.accuracy}m`);
    console.log(`  📸 Media Files:`);
    console.log(`     - Images: ${mediaUrls?.images?.length || 0} files`);
    console.log(`     - Videos: ${mediaUrls?.videos?.length || 0} files`);
    console.log('═════════════════════════\n');

    const report = new Report({
      title,
      description,
      category,
      severity,
      location,
      coordinates,
      mediaUrls,
      citizenId: userId,
    });

    await report.save();

    console.log('✅ Report Created Successfully');
    console.log(`Report ID: ${report._id}\n`);

    res.status(201).json({
      message: 'Report created successfully',
      report,
    });
  } catch (error) {
    console.error('❌ Failed to create report:', error.message);
    res.status(500).json({ message: 'Failed to create report', error: error.message });
  }
});

// Get user's reports
router.get('/reports', authenticateToken, authorizeCitizen, async (req, res) => {
  try {
    const userId = req.user.userId;
    console.log('\n📋 FETCHING REPORTS:');
    console.log('   User ID:', userId);
    
    const reports = await Report.find({ citizenId: userId }).sort({ createdAt: -1 });
    console.log('   Found:', reports.length, 'reports');
    
    if (reports.length === 0) {
      console.log('   ⚠️ No reports found for this user');
      // Debug: Check total reports in DB
      const allReports = await Report.countDocuments();
      console.log('   Total reports in DB:', allReports);
    }

    res.json({ reports });
  } catch (error) {
    console.error('❌ Error fetching reports:', error.message);
    res.status(500).json({ message: 'Failed to fetch reports', error: error.message });
  }
});

// Get report details
router.get('/reports/:id', authenticateToken, authorizeCitizen, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Ensure the citizen can only view their own reports
    if (report.citizenId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Unauthorized access to this report' });
    }

    res.json({ report });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch report', error: error.message });
  }
});

// Get digital twin data
router.get('/digital-twin/:cityId', authenticateToken, authorizeCitizen, async (req, res) => {
  try {
    const digitalTwin = await DigitalTwin.findById(req.params.cityId);

    if (!digitalTwin) {
      return res.status(404).json({ message: 'City not found' });
    }

    const heatmaps = await Heatmap.find({ cityId: req.params.cityId });

    res.json({
      digitalTwin,
      heatmaps,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch digital twin data', error: error.message });
  }
});

// Get all cities
router.get('/cities', authenticateToken, authorizeCitizen, async (req, res) => {
  try {
    const cities = await DigitalTwin.find();
    res.json({ cities });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch cities', error: error.message });
  }
});

export default router;
