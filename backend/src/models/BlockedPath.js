import mongoose from 'mongoose';

const blockedPathSchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    edgeKey: { type: String, required: true },
    fromNode: { type: String, required: true },
    toNode: { type: String, required: true },
    fromLabel: { type: String, default: '' },
    toLabel: { type: String, default: '' },
    reason: { type: String, required: true },
    active: { type: Boolean, default: true },
    blockedBy: { type: String, default: 'Admin' },
    blockedAt: { type: Date, default: Date.now },
    unblockedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('BlockedPath', blockedPathSchema);
