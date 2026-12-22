import mongoose from 'mongoose';

const stationSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, default: '' },
    nameMr: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zone: { type: String, default: 'Central Railway (CR)' },
    division: { type: String, default: '' },
    description: { type: String, default: '' },
    totalPlatforms: { type: Number, default: 1 },
    mapWidth: { type: Number, default: 1000 },
    mapHeight: { type: Number, default: 620 },
    floors: { type: [String], default: ['ground', 'fob'] },
    isActive: { type: Boolean, default: true },
    isDemoData: { type: Boolean, default: true },
    emergencyHelpline: { type: String, default: '139' },
    rpfHelpline: { type: String, default: '182' },
    address: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Station', stationSchema);
