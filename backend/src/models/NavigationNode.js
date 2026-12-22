import mongoose from 'mongoose';

const navigationNodeSchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    nodeKey: { type: String, required: true, unique: true },
    label: { type: String, required: true },
    labelHi: { type: String, default: '' },
    labelMr: { type: String, default: '' },
    type: { type: String, required: true },
    floor: { type: String, enum: ['ground', 'fob'], default: 'ground' },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    qrCode: { type: String, default: '', index: true },
    isQrCheckpoint: { type: Boolean, default: false },
    isAccessible: { type: Boolean, default: true },
    platformCode: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('NavigationNode', navigationNodeSchema);
