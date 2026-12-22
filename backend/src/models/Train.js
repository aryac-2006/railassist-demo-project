import mongoose from 'mongoose';

const trainSchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    trainNumber: { type: String, required: true, trim: true },
    name: { type: String, required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    scheduledArrival: { type: String, default: '--' },
    scheduledDeparture: { type: String, required: true },
    expectedArrival: { type: String, default: '--' },
    expectedDeparture: { type: String, required: true },
    delayMinutes: { type: Number, default: 0 },
    platformCode: { type: String, required: true },
    previousPlatform: { type: String, default: '' },
    status: {
      type: String,
      enum: ['on_time', 'delayed', 'boarding', 'departed', 'platform_changed', 'cancelled'],
      default: 'on_time',
    },
    coachPosition: { type: String, default: 'ENG-GEN-S1-S8-B1-B4-A1-A2-GEN-SLR' },
    trainType: { type: String, default: 'Superfast Express' },
    minutesToDeparture: { type: Number, default: 30 },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

trainSchema.index({ stationCode: 1, trainNumber: 1 }, { unique: true });

export default mongoose.model('Train', trainSchema);
