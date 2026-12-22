import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '', trim: true },
    role: { type: String, enum: ['passenger', 'admin'], default: 'passenger' },
    preferredLanguage: { type: String, enum: ['en', 'hi', 'mr'], default: 'en' },
    accessibilityNeeded: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
