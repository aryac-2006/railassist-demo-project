import mongoose from 'mongoose';

const emergencySchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    reporterId: { type: String, default: '' },
    reporterName: { type: String, required: true },
    contactPhone: { type: String, default: '' },
    category: {
      type: String,
      enum: ['medical', 'security', 'lost_person', 'accessibility_help', 'fire_hazard', 'other'],
      required: true,
    },
    locationNodeKey: { type: String, default: '' },
    locationLabel: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'acknowledged', 'in_progress', 'resolved'],
      default: 'open',
    },
    priority: { type: String, enum: ['medium', 'high', 'critical'], default: 'high' },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Emergency', emergencySchema);
