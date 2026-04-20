import mongoose from 'mongoose';

const digitalTwinSchema = new mongoose.Schema(
  {
    cityName: {
      type: String,
      required: true,
      unique: true,
    },
    cityCode: {
      type: String,
      unique: true,
    },
    description: String,
    coordinates: {
      latitude: Number,
      longitude: Number,
    },
    population: Number,
    area: Number,
    zones: [
      {
        name: String,
        type: String,
        coordinates: {
          latitude: Number,
          longitude: Number,
        },
      },
    ],
    topology: {
      roads: Number,
      buildings: Number,
      greenSpaces: Number,
      waterBodies: Number,
    },
    heatmapData: [
      {
        name: String,
        type: String, // temperature, pollution, flooding, green-cover
        intensity: [Number],
        zones: [String],
      },
    ],
    metrics: {
      airQuality: Number,
      waterQuality: Number,
      greenCoverage: Number,
      floodRisk: Number,
      populationDensity: Number,
    },
    reportStats: {
      total: Number,
      resolved: Number,
      pending: Number,
      criticalIssues: Number,
    },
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

export default mongoose.model('DigitalTwin', digitalTwinSchema);
