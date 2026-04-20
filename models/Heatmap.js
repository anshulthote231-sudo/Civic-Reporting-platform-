import mongoose from 'mongoose';

const heatmapSchema = new mongoose.Schema(
  {
    cityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DigitalTwin',
      required: true,
    },
    type: {
      type: String,
      enum: ['temperature', 'pollution', 'flooding', 'green-cover', 'traffic'],
      required: true,
    },
    intensity: [Number],
    zones: [
      {
        name: String,
        value: Number,
        coordinates: {
          latitude: Number,
          longitude: Number,
        },
      },
    ],
    timestamp: {
      type: Date,
      default: Date.now,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Heatmap', heatmapSchema);
