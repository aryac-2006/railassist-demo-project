import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, default: null, index: true },
    stationCode: { type: String, required: true, uppercase: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['platform_change', 'delay', 'path_blocked', 'emergency', 'system', 'general'],
      default: 'general',
    },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'info' },
    readBy: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
