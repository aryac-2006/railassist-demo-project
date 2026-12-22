import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    title: { type: String, required: true },
    titleHi: { type: String, default: '' },
    titleMr: { type: String, default: '' },
    message: { type: String, required: true },
    messageHi: { type: String, default: '' },
    messageMr: { type: String, default: '' },
    type: {
      type: String,
      enum: ['platform_change', 'delay', 'crowd', 'facility', 'safety', 'path_blocked', 'general'],
      default: 'general',
    },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'info' },
    relatedTrainNumber: { type: String, default: '' },
    oldPlatform: { type: String, default: '' },
    newPlatform: { type: String, default: '' },
    active: { type: Boolean, default: true },
    createdBy: { type: String, default: 'Station Operations' },
  },
  { timestamps: true }
);

export default mongoose.model('Alert', alertSchema);
