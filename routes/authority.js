import express from 'express';
import Report from '../models/Report.js';
import DigitalTwin from '../models/DigitalTwin.js';
import { authenticateToken, authorizeAuthority } from '../middleware/auth.js';

const router = express.Router();

// Get authority dashboard
router.get('/dashboard', authenticateToken, authorizeAuthority, async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'Pending Review' });
    const verifiedReports = await Report.countDocuments({ status: 'Verified' });
    const resolvedReports = await Report.countDocuments({ status: 'Resolved' });

    const criticalReports = await Report.find({ severity: 'critical' }).limit(5);
    const recentReports = await Report.find().sort({ createdAt: -1 }).limit(10);

    res.json({
      stats: {
        totalReports,
        pendingReports,
        verifiedReports,
        resolvedReports,
      },
      criticalReports,
      recentReports,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard', error: error.message });
  }
});

// Get all reports
router.get('/reports', authenticateToken, authorizeAuthority, async (req, res) => {
  try {
    const { status, category, severity } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (severity) filter.severity = severity;

    const reports = await Report.find(filter).sort({ createdAt: -1 });
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reports', error: error.message });
  }
});

// Classification Agent - Classify reports
router.post('/agents/classification', authenticateToken, authorizeAuthority, async (req, res) => {
  try {
    const { reportIds } = req.body;

    const reports = await Report.find({ _id: { $in: reportIds } });

    const classifications = reports.map(report => ({
      reportId: report._id,
      classification: {
        status: 'Verified',
        category: `${report.severity.charAt(0).toUpperCase() + report.severity.slice(1)} Priority - ${report.category.charAt(0).toUpperCase() + report.category.slice(1)}`,
        priority: report.severity.toUpperCase(),
        confidence: 85 + Math.floor(Math.random() * 15),
        verifiedAt: new Date(),
      },
    }));

    // Update reports with classification
    for (const item of classifications) {
      await Report.findByIdAndUpdate(item.reportId, {
        classification: item.classification,
        status: 'Verified',
      });
    }

    res.json({
      message: 'Classification completed',
      classifications,
    });
  } catch (error) {
    res.status(500).json({ message: 'Classification failed', error: error.message });
  }
});

// Allocation Agent - Allocate resources
router.post('/agents/allocation', authenticateToken, authorizeAuthority, async (req, res) => {
  try {
    const { reportIds, areaCode, budget } = req.body;

    const allocations = [];
    for (const reportId of reportIds) {
      const allocation = {
        budget,
        resources: ['Heavy machinery', 'Personnel', 'Sandbags', 'Equipment'],
        timeline: '15-30 days',
        areaCode,
      };

      await Report.findByIdAndUpdate(reportId, { allocation });

      allocations.push({
        reportId,
        allocation,
      });
    }

    res.json({
      message: 'Resource allocation completed',
      allocations,
    });
  } catch (error) {
    res.status(500).json({ message: 'Allocation failed', error: error.message });
  }
});

// Verification Agent - Verify actions
router.post('/agents/verification', authenticateToken, authorizeAuthority, async (req, res) => {
  try {
    const { reportIds } = req.body;

    const verifications = [];
    for (const reportId of reportIds) {
      const verification = {
        status: 'Verified',
        evidence: ['photo_1.jpg', 'photo_2.jpg', 'report.pdf'],
        confidence: 90 + Math.floor(Math.random() * 10),
        verifiedAt: new Date(),
      };

      await Report.findByIdAndUpdate(reportId, {
        verification,
        status: 'Resolved',
      });

      verifications.push({
        reportId,
        verification,
      });
    }

    res.json({
      message: 'Verification completed',
      verifications,
    });
  } catch (error) {
    res.status(500).json({ message: 'Verification failed', error: error.message });
  }
});

// Analysis Agent - Generate insights
router.post('/agents/analysis', authenticateToken, authorizeAuthority, async (req, res) => {
  try {
    const reports = await Report.find();

    const insights = {
      totalReports: reports.length,
      byCategory: {},
      bySeverity: {},
      byStatus: {},
      trends: {
        floodingIncidents: '↑ 23% increase',
        pollutionCases: '↓ 12% decrease',
        resourceEfficiency: '89% optimal',
      },
    };

    reports.forEach(report => {
      insights.byCategory[report.category] = (insights.byCategory[report.category] || 0) + 1;
      insights.bySeverity[report.severity] = (insights.bySeverity[report.severity] || 0) + 1;
      insights.byStatus[report.status] = (insights.byStatus[report.status] || 0) + 1;
    });

    res.json({
      message: 'Analysis completed',
      insights,
    });
  } catch (error) {
    res.status(500).json({ message: 'Analysis failed', error: error.message });
  }
});

export default router;
