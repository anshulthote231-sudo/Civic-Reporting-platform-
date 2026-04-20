import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['flooding', 'pollution', 'waste', 'infrastructure', 'green-space', 'other'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    location: {
      type: String,
      required: true,
    },
    coordinates: {
      latitude: Number,
      longitude: Number,
      address: String,
      accuracy: Number,
    },
    mediaUrls: {
      images: [String],
      videos: [String],
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending Review', 'Verified', 'In Progress', 'Resolved'],
      default: 'Pending Review',
    },
    classification: {
      status: String,
      category: String,
      priority: String,
      confidence: Number,
      verifiedAt: Date,
    },
    allocation: {
      budget: String,
      resources: [String],
      timeline: String,
      areaCode: String,
    },
    verification: {
      status: String,
      evidence: [String],
      confidence: Number,
      verifiedAt: Date,
    },
    images: [String],
    attachments: [String],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
