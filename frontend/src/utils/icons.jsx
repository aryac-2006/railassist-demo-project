import React from 'react';
import {
  TrainFront,
  DoorOpen,
  LogOut,
  Ticket,
  UtensilsCrossed,
  Droplets,
  Armchair,
  ArrowUpDown,
  TrendingUp,
  Footprints,
  Accessibility,
  Cross,
  Shield,
  Info,
  Briefcase,
  CreditCard,
  MapPin,
  Bath,
  Waypoints,
} from 'lucide-react';

export function FacilityIcon({ type, className = 'w-4 h-4' }) {
  switch (type) {
    case 'platform':
      return <TrainFront className={className} />;
    case 'entrance':
      return <DoorOpen className={className} />;
    case 'exit':
      return <LogOut className={className} />;
    case 'ticket_counter':
    case 'reservation':
      return <Ticket className={className} />;
    case 'food_court':
      return <UtensilsCrossed className={className} />;
    case 'water_booth':
      return <Droplets className={className} />;
    case 'waiting_room':
      return <Armchair className={className} />;
    case 'lift':
      return <ArrowUpDown className={className} />;
    case 'escalator':
      return <TrendingUp className={className} />;
    case 'stairs':
      return <Footprints className={className} />;
    case 'ramp':
      return <Accessibility className={className} />;
    case 'medical':
      return <Cross className={className} />;
    case 'police':
      return <Shield className={className} />;
    case 'help_desk':
      return <Info className={className} />;
    case 'cloak_room':
      return <Briefcase className={className} />;
    case 'atm':
      return <CreditCard className={className} />;
    case 'washroom':
      return <Bath className={className} />;
    case 'fob':
      return <Waypoints className={className} />;
    default:
      return <MapPin className={className} />;
  }
}

export const NODE_COLORS = {
  entrance: '#059669',
  exit: '#0D9488',
  platform: '#0B1F3A',
  ticket_counter: '#1D4ED8',
  reservation: '#1E40AF',
  washroom: '#0284C7',
  waiting_room: '#4F46E5',
  food_court: '#D97706',
  water_booth: '#0891B2',
  lift: '#059669',
  ramp: '#16A34A',
  escalator: '#7C3AED',
  stairs: '#64748B',
  fob: '#334155',
  medical: '#DC2626',
  police: '#1E3A8A',
  help_desk: '#2563EB',
  cloak_room: '#6D28D9',
  atm: '#0F766E',
  walkway: '#94A3B8',
};
