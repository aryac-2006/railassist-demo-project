import mongoose from 'mongoose';

const platformSchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    code: { type: String, required: true, uppercase: true },
    number: { type: Number, required: true },
    name: { type: String, required: true },
    direction: { type: String, default: 'Up / Down Main Line' },
    lengthMeters: { type: Number, default: 550 },
    coachRange: { type: String, default: 'ENG - S12 - B6 - A2 - SLR' },
    status: {
      type: String,
      enum: ['open', 'crowded', 'maintenance', 'closed'],
      default: 'open',
    },
    hasLift: { type: Boolean, default: false },
    hasEscalator: { type: Boolean, default: false },
    hasRamp: { type: Boolean, default: false },
    hasTactilePath: { type: Boolean, default: true },
    hasSeating: { type: Boolean, default: true },
    hasDrinkingWater: { type: Boolean, default: true },
    nodeKey: { type: String, required: true },
  },
  { timestamps: true }
);

platformSchema.index({ stationCode: 1, code: 1 }, { unique: true });

export default mongoose.model('Platform', platformSchema);
