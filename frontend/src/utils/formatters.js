export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  if (s < 60) return `${s} sec`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (rem === 0) return `${mins} min`;
  return `${mins} min ${rem} s`;
}

export function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(dateStr).toLocaleDateString();
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '--';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const FACILITY_TYPE_LABELS = {
  entrance: 'Entrance',
  exit: 'Exit',
  ticket_counter: 'Ticket Counter',
  reservation: 'PRS Reservation',
  platform: 'Platform',
  washroom: 'Washroom',
  waiting_room: 'Waiting Room',
  food_court: 'Food Court',
  water_booth: 'Drinking Water',
  lift: 'Lift / Elevator',
  escalator: 'Escalator',
  stairs: 'Stairs',
  ramp: 'Wheelchair Ramp',
  fob: 'Foot Overbridge',
  medical: 'Medical Aid',
  police: 'RPF Police',
  help_desk: 'Help Desk',
  cloak_room: 'Cloak Room',
  atm: 'ATM',
  parking: 'Parking',
  walkway: 'Concourse Walkway',
};

export function humanizeType(type) {
  return FACILITY_TYPE_LABELS[type] || String(type || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
