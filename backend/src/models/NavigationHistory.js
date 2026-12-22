import mongoose from 'mongoose';

const navigationHistorySchema = new mongoose.Schema(
  {
    userId: { type: String, default: 'guest', index: true },
    stationCode: { type: String, required: true, uppercase: true },
    fromNodeKey: { type: String, required: true },
    fromLabel: { type: String, required: true },
    toNodeKey: { type: String, required: true },
    toLabel: { type: String, required: true },
    distanceMeters: { type: Number, required: true },
    estimatedSeconds: { type: Number, required: true },
    accessibleOnly: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('NavigationHistory', navigationHistorySchema);
