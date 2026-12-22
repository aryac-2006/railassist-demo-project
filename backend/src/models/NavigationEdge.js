import mongoose from 'mongoose';

const navigationEdgeSchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    edgeKey: { type: String, required: true, unique: true },
    fromNode: { type: String, required: true },
    toNode: { type: String, required: true },
    distanceMeters: { type: Number, required: true, min: 1 },
    pathType: {
      type: String,
      enum: ['walkway', 'stairs', 'lift', 'escalator', 'ramp', 'fob_bridge', 'platform_walk'],
      default: 'walkway',
    },
    isAccessible: { type: Boolean, default: true },
    bidirectional: { type: Boolean, default: true },
    estimatedSeconds: { type: Number, default: 20 },
    isBlocked: { type: Boolean, default: false },
    blockedReason: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('NavigationEdge', navigationEdgeSchema);
