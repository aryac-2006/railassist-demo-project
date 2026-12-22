import mongoose from 'mongoose';

const facilitySchema = new mongoose.Schema(
  {
    stationCode: { type: String, required: true, uppercase: true, index: true },
    facilityKey: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    nameHi: { type: String, default: '' },
    nameMr: { type: String, default: '' },
    type: {
      type: String,
      enum: [
        'entrance',
        'exit',
        'ticket_counter',
        'reservation',
        'platform',
        'washroom',
        'waiting_room',
        'food_court',
        'water_booth',
        'lift',
        'escalator',
        'stairs',
        'ramp',
        'fob',
        'medical',
        'police',
        'help_desk',
        'cloak_room',
        'atm',
        'parking',
      ],
      required: true,
    },
    floor: { type: String, enum: ['ground', 'fob'], default: 'ground' },
    nodeKey: { type: String, required: true },
    platformCode: { type: String, default: '' },
    isAccessible: { type: Boolean, default: true },
    wheelchairFriendly: { type: Boolean, default: true },
    hours: { type: String, default: '24 Hours' },
    description: { type: String, default: '' },
    status: { type: String, enum: ['open', 'closed', 'maintenance'], default: 'open' },
  },
  { timestamps: true }
);

export default mongoose.model('Facility', facilitySchema);
