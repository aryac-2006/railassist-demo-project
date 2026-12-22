import bcrypt from 'bcryptjs';

/**
 * Realistic demonstration seed dataset for RailAssist.
 * Primary Station: Pune Junction (PUNE) — 6 platforms, 46 connected navigation nodes
 * Secondary Station: Dadar Central (DR) — 4 platforms, 22 connected navigation nodes
 *
 * NOTE: Train timings, alerts, and emergency samples are demonstration data
 * and clearly labeled as such across APIs and UI.
 */

export function buildSeedUsers() {
  return [
    {
      name: 'Station Administrator',
      email: 'admin@railassist.in',
      passwordHash: bcrypt.hashSync('Admin@123', 10),
      phone: '+91 20 2612 0001',
      role: 'admin',
      preferredLanguage: 'en',
      accessibilityNeeded: false,
      active: true,
    },
    {
      name: 'Aarav Kulkarni',
      email: 'passenger@railassist.in',
      passwordHash: bcrypt.hashSync('Passenger@123', 10),
      phone: '+91 98220 11223',
      role: 'passenger',
      preferredLanguage: 'en',
      accessibilityNeeded: false,
      active: true,
    },
    {
      name: 'Meera Deshmukh',
      email: 'meera@railassist.in',
      passwordHash: bcrypt.hashSync('Meera@123', 10),
      phone: '+91 98221 44556',
      role: 'passenger',
      preferredLanguage: 'mr',
      accessibilityNeeded: true,
      active: true,
    },
  ];
}

export const seedStations = [
  {
    code: 'PUNE',
    name: 'Pune Junction',
    nameHi: 'पुणे जंक्शन',
    nameMr: 'पुणे जंक्शन',
    city: 'Pune',
    state: 'Maharashtra',
    zone: 'Central Railway (CR)',
    division: 'Pune Division',
    description:
      'Major junction connecting Mumbai, Solapur, Miraj, and Daund corridors. Features two Foot Overbridges, lifts, escalators, and step-free ramp access across platforms.',
    totalPlatforms: 6,
    mapWidth: 1000,
    mapHeight: 620,
    floors: ['ground', 'fob'],
    isActive: true,
    isDemoData: true,
    emergencyHelpline: '139',
    rpfHelpline: '182',
    address: 'Raja Bahadur Mill Road, Sangamvadi, Pune, Maharashtra 411001',
  },
  {
    code: 'DR',
    name: 'Dadar Central',
    nameHi: 'दादर सेंट्रल',
    nameMr: 'दादर सेंट्रल',
    city: 'Mumbai',
    state: 'Maharashtra',
    zone: 'Central Railway (CR)',
    division: 'Mumbai Division',
    description:
      'High-footfall interchange junction serving long-distance express and suburban lines with elevated Foot Overbridge connectors.',
    totalPlatforms: 4,
    mapWidth: 1000,
    mapHeight: 540,
    floors: ['ground', 'fob'],
    isActive: true,
    isDemoData: true,
    emergencyHelpline: '139',
    rpfHelpline: '182',
    address: 'Dadar East, Mumbai, Maharashtra 400014',
  },
];

export const seedPlatforms = [
  // Pune Junction
  { stationCode: 'PUNE', code: 'PF-1', number: 1, name: 'Platform 1 (Main Building)', direction: 'Mumbai / Express Terminating', lengthMeters: 620, coachRange: 'ENG - SLR - GEN - S1-S10 - B1-B4 - A1 - GEN', status: 'open', hasLift: true, hasEscalator: true, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'pune-pf1-mid' },
  { stationCode: 'PUNE', code: 'PF-2', number: 2, name: 'Platform 2', direction: 'Solapur / Daund Bound', lengthMeters: 590, coachRange: 'ENG - GEN - S1-S8 - B1-B3 - A1-A2 - SLR', status: 'crowded', hasLift: true, hasEscalator: false, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'pune-pf2-mid' },
  { stationCode: 'PUNE', code: 'PF-3', number: 3, name: 'Platform 3', direction: 'Mumbai CSMT Bound', lengthMeters: 590, coachRange: 'ENG - C1-C10 - D1-D4 - E1 - SLR', status: 'open', hasLift: true, hasEscalator: true, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'pune-pf3-mid' },
  { stationCode: 'PUNE', code: 'PF-4', number: 4, name: 'Platform 4', direction: 'Miraj / Kolhapur / South', lengthMeters: 575, coachRange: 'ENG - GEN - S1-S9 - B1-B3 - A1 - SLR', status: 'open', hasLift: true, hasEscalator: false, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'pune-pf4-mid' },
  { stationCode: 'PUNE', code: 'PF-5', number: 5, name: 'Platform 5', direction: 'Howrah / Delhi / North-East', lengthMeters: 610, coachRange: 'ENG - H1 - A1-A2 - B1-B6 - S1-S8 - GEN', status: 'open', hasLift: true, hasEscalator: true, hasRamp: false, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'pune-pf5-mid' },
  { stationCode: 'PUNE', code: 'PF-6', number: 6, name: 'Platform 6 (North Side)', direction: 'Lonavala / Suburban & Special', lengthMeters: 520, coachRange: 'ENG - GEN - S1-S6 - B1-B2 - SLR', status: 'open', hasLift: true, hasEscalator: false, hasRamp: true, hasTactilePath: false, hasSeating: true, hasDrinkingWater: true, nodeKey: 'pune-pf6-mid' },
  // Dadar Central
  { stationCode: 'DR', code: 'PF-1', number: 1, name: 'Platform 1', direction: 'CSMT Slow / Main', lengthMeters: 480, coachRange: 'FC - GEN - LADIES - DIVYANG', status: 'open', hasLift: true, hasEscalator: true, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'dr-pf1-mid' },
  { stationCode: 'DR', code: 'PF-2', number: 2, name: 'Platform 2', direction: 'Kalyan / Thane Fast', lengthMeters: 520, coachRange: 'FC - GEN - LADIES - DIVYANG', status: 'crowded', hasLift: true, hasEscalator: true, hasRamp: false, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'dr-pf2-mid' },
  { stationCode: 'DR', code: 'PF-3', number: 3, name: 'Platform 3', direction: 'Outstation Mail / Express', lengthMeters: 600, coachRange: 'ENG - GEN - S1-S10 - B1-B4 - A1 - SLR', status: 'open', hasLift: true, hasEscalator: false, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'dr-pf3-mid' },
  { stationCode: 'DR', code: 'PF-4', number: 4, name: 'Platform 4', direction: 'Pune / Nashik Express', lengthMeters: 600, coachRange: 'ENG - S1-S8 - B1-B3 - A1-A2 - SLR', status: 'open', hasLift: true, hasEscalator: false, hasRamp: true, hasTactilePath: true, hasSeating: true, hasDrinkingWater: true, nodeKey: 'dr-pf4-mid' },
];

// Pune Junction schematic coordinates:
// Ground width: 1000, height: 620
// South Main Concourse / Building: y = 510..585
// PF-1: y = 455
// PF-2: y = 375
// PF-3: y = 305
// PF-4: y = 230
// PF-5: y = 160
// PF-6: y = 90
// North Exit (Tadiwala Rd): y = 42
// West FOB corridor: x = 290
// East FOB corridor: x = 700
export const seedNodes = [
  // ---- PUNE JUNCTION: Entrance, Concourse & Ground Amenities ----
  { stationCode: 'PUNE', nodeKey: 'pune-ent-main', label: 'Main Entrance (Gate 1)', labelHi: 'मुख्य प्रवेश द्वार (गेट 1)', labelMr: 'मुख्य प्रवेशद्वार (गेट 1)', type: 'entrance', floor: 'ground', x: 500, y: 585, qrCode: 'RA-PUNE-ENT-01', isQrCheckpoint: true, isAccessible: true, description: 'Main portico entrance on Raja Bahadur Mill Road with wheelchair drop-off bay.' },
  { stationCode: 'PUNE', nodeKey: 'pune-ent-east', label: 'East Entrance / Auto Stand', labelHi: 'पूर्वी प्रवेश द्वार / ऑटो स्टैंड', labelMr: 'पूर्व प्रवेशद्वार / ऑटो स्टँड', type: 'entrance', floor: 'ground', x: 860, y: 585, qrCode: 'RA-PUNE-ENT-02', isQrCheckpoint: true, isAccessible: true, description: 'East entrance adjacent to prepaid auto-rickshaw stand.' },
  { stationCode: 'PUNE', nodeKey: 'pune-exit-south', label: 'South Exit (Cab Bay)', labelHi: 'दक्षिण निकास (कैब बे)', labelMr: 'दक्षिण निकास (कॅब बे)', type: 'exit', floor: 'ground', x: 145, y: 585, qrCode: 'RA-PUNE-EXIT-01', isQrCheckpoint: true, isAccessible: true, description: 'Dedicated exit toward app-based cab pickup zone and bus stop.' },
  { stationCode: 'PUNE', nodeKey: 'pune-exit-north', label: 'North Exit (Tadiwala Rd)', labelHi: 'उत्तर निकास (ताडीवाला रोड)', labelMr: 'उत्तर निकास (ताडीवाला रोड)', type: 'exit', floor: 'ground', x: 500, y: 38, qrCode: 'RA-PUNE-EXIT-02', isQrCheckpoint: true, isAccessible: true, description: 'North side exit connecting to Tadiwala Road and Metro feeder stop.' },

  { stationCode: 'PUNE', nodeKey: 'pune-concourse-w', label: 'West Concourse Hall', labelHi: 'पश्चिम कॉनकोर्स हॉल', labelMr: 'पश्चिम कॉनकोर्स हॉल', type: 'walkway', floor: 'ground', x: 290, y: 530, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'Main concourse junction near reservation counters.' },
  { stationCode: 'PUNE', nodeKey: 'pune-concourse-c', label: 'Central Concourse Hall', labelHi: 'केंद्रीय कॉनकोर्स हॉल', labelMr: 'मध्य कॉनकोर्स हॉल', type: 'help_desk', floor: 'ground', x: 500, y: 530, qrCode: 'RA-PUNE-CON-01', isQrCheckpoint: true, isAccessible: true, description: 'Main enquiry & passenger assistance desk with live display board.' },
  { stationCode: 'PUNE', nodeKey: 'pune-concourse-e', label: 'East Concourse Hall', labelHi: 'पूर्वी कॉनकोर्स हॉल', labelMr: 'पूर्व कॉनकोर्स हॉल', type: 'walkway', floor: 'ground', x: 700, y: 530, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'East concourse leading to general ticketing and food plaza.' },

  { stationCode: 'PUNE', nodeKey: 'pune-ticket-main', label: 'Unreserved Ticket Counter', labelHi: 'अनारक्षित टिकट काउंटर', labelMr: 'अनारक्षित तिकीट काउंटर', type: 'ticket_counter', floor: 'ground', x: 610, y: 565, qrCode: 'RA-PUNE-TKT-01', isQrCheckpoint: true, isAccessible: true, description: 'UTS ticket windows 1–8 and ATVMs.' },
  { stationCode: 'PUNE', nodeKey: 'pune-prs', label: 'PRS Reservation Office', labelHi: 'आरक्षण कार्यालय (PRS)', labelMr: 'आरक्षण कार्यालय (PRS)', type: 'reservation', floor: 'ground', x: 380, y: 565, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'Reserved ticket booking & Tatkal counters.' },
  { stationCode: 'PUNE', nodeKey: 'pune-waiting-ac', label: 'AC Waiting Room', labelHi: 'एसी प्रतीक्षालय', labelMr: 'एसी प्रतीक्षालय', type: 'waiting_room', floor: 'ground', x: 180, y: 525, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'Air-conditioned waiting lounge with charging ports.' },
  { stationCode: 'PUNE', nodeKey: 'pune-food-court', label: 'Food Plaza & Refreshments', labelHi: 'फूड प्लाजा एवं जलपान', labelMr: 'फूड प्लाझा आणि अल्पोपहार', type: 'food_court', floor: 'ground', x: 825, y: 525, qrCode: 'RA-PUNE-FOOD-01', isQrCheckpoint: true, isAccessible: true, description: 'IRCTC Jan Aahar & multi-cuisine food plaza.' },
  { stationCode: 'PUNE', nodeKey: 'pune-cloak', label: 'Cloak Room & Luggage', labelHi: 'क्लॉक रूम एवं सामान घर', labelMr: 'क्लॉक रूम व सामान कक्ष', type: 'cloak_room', floor: 'ground', x: 95, y: 455, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: '24-hour left luggage counter near PF-1 West.' },
  { stationCode: 'PUNE', nodeKey: 'pune-medical', label: 'Medical Aid Room', labelHi: 'प्राथमिक चिकित्सा कक्ष', labelMr: 'प्रथमोपचार कक्ष', type: 'medical', floor: 'ground', x: 420, y: 455, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'First-aid station & wheelchair pickup point on PF-1.' },
  { stationCode: 'PUNE', nodeKey: 'pune-police', label: 'RPF Assistance Booth', labelHi: 'आरपीएफ सहायता बूथ', labelMr: 'आरपीएफ मदत केंद्र', type: 'police', floor: 'ground', x: 580, y: 455, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'Railway Protection Force security desk on PF-1.' },
  { stationCode: 'PUNE', nodeKey: 'pune-wash-pf1', label: 'Washrooms (PF-1 East)', labelHi: 'शौचालय (प्लेटफॉर्म 1 पूर्व)', labelMr: 'स्वच्छतागृह (प्लॅटफॉर्म 1 पूर्व)', type: 'washroom', floor: 'ground', x: 830, y: 455, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'Pay-and-use washrooms with Divyangjan accessible stall.' },
  { stationCode: 'PUNE', nodeKey: 'pune-water-pf1', label: 'Water Booth (PF-1)', labelHi: 'पेयजल बूथ (प्लेटफॉर्म 1)', labelMr: 'पिण्याचे पाणी (प्लॅटफॉर्म 1)', type: 'water_booth', floor: 'ground', x: 500, y: 472, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'Filtered cold drinking water dispenser.' },
  { stationCode: 'PUNE', nodeKey: 'pune-atm', label: 'ATM & Digital Kiosk', labelHi: 'एटीएम एवं डिजिटल कियोस्क', labelMr: 'एटीएम आणि डिजिटल किऑस्क', type: 'atm', floor: 'ground', x: 755, y: 565, qrCode: '', isQrCheckpoint: false, isAccessible: true, description: 'SBI ATM & station information kiosk.' },

  // ---- PUNE JUNCTION: Platform Nodes (West, Mid, East) ----
  { stationCode: 'PUNE', nodeKey: 'pune-pf1-w', label: 'PF-1 West End', labelHi: 'प्लेटफॉर्म 1 पश्चिम', labelMr: 'प्लॅटफॉर्म 1 पश्चिम', type: 'platform', floor: 'ground', x: 290, y: 455, platformCode: 'PF-1', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf1-mid', label: 'Platform 1 (Central)', labelHi: 'प्लेटफॉर्म 1 (मध्य)', labelMr: 'प्लॅटफॉर्म 1 (मध्य)', type: 'platform', floor: 'ground', x: 500, y: 455, platformCode: 'PF-1', qrCode: 'RA-PUNE-PF1-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf1-e', label: 'PF-1 East End', labelHi: 'प्लेटफॉर्म 1 पूर्व', labelMr: 'प्लॅटफॉर्म 1 पूर्व', type: 'platform', floor: 'ground', x: 700, y: 455, platformCode: 'PF-1', isQrCheckpoint: false, isAccessible: true },

  { stationCode: 'PUNE', nodeKey: 'pune-pf2-w', label: 'PF-2 West Access', labelHi: 'प्लेटफॉर्म 2 पश्चिम', labelMr: 'प्लॅटफॉर्म 2 पश्चिम', type: 'platform', floor: 'ground', x: 290, y: 375, platformCode: 'PF-2', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf2-mid', label: 'Platform 2 (Central)', labelHi: 'प्लेटफॉर्म 2 (मध्य)', labelMr: 'प्लॅटफॉर्म 2 (मध्य)', type: 'platform', floor: 'ground', x: 500, y: 375, platformCode: 'PF-2', qrCode: 'RA-PUNE-PF2-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf2-e', label: 'PF-2 East Access', labelHi: 'प्लेटफॉर्म 2 पूर्व', labelMr: 'प्लॅटफॉर्म 2 पूर्व', type: 'platform', floor: 'ground', x: 700, y: 375, platformCode: 'PF-2', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-water-pf2', label: 'Water Booth (PF-2/3)', labelHi: 'पेयजल बूथ (प्लेटफॉर्म 2/3)', labelMr: 'पिण्याचे पाणी (प्लॅटफॉर्म 2/3)', type: 'water_booth', floor: 'ground', x: 165, y: 340, isQrCheckpoint: false, isAccessible: true },

  { stationCode: 'PUNE', nodeKey: 'pune-pf3-w', label: 'PF-3 West Access', labelHi: 'प्लेटफॉर्म 3 पश्चिम', labelMr: 'प्लॅटफॉर्म 3 पश्चिम', type: 'platform', floor: 'ground', x: 290, y: 305, platformCode: 'PF-3', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf3-mid', label: 'Platform 3 (Central)', labelHi: 'प्लेटफॉर्म 3 (मध्य)', labelMr: 'प्लॅटफॉर्म 3 (मध्य)', type: 'platform', floor: 'ground', x: 500, y: 305, platformCode: 'PF-3', qrCode: 'RA-PUNE-PF3-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf3-e', label: 'PF-3 East Access', labelHi: 'प्लेटफॉर्म 3 पूर्व', labelMr: 'प्लॅटफॉर्म 3 पूर्व', type: 'platform', floor: 'ground', x: 700, y: 305, platformCode: 'PF-3', isQrCheckpoint: false, isAccessible: true },

  { stationCode: 'PUNE', nodeKey: 'pune-pf4-w', label: 'PF-4 West Access', labelHi: 'प्लेटफॉर्म 4 पश्चिम', labelMr: 'प्लॅटफॉर्म 4 पश्चिम', type: 'platform', floor: 'ground', x: 290, y: 230, platformCode: 'PF-4', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf4-mid', label: 'Platform 4 (Central)', labelHi: 'प्लेटफॉर्म 4 (मध्य)', labelMr: 'प्लॅटफॉर्म 4 (मध्य)', type: 'platform', floor: 'ground', x: 500, y: 230, platformCode: 'PF-4', qrCode: 'RA-PUNE-PF4-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf4-e', label: 'PF-4 East Access', labelHi: 'प्लेटफॉर्म 4 पूर्व', labelMr: 'प्लॅटफॉर्म 4 पूर्व', type: 'platform', floor: 'ground', x: 700, y: 230, platformCode: 'PF-4', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-wash-pf4', label: 'Washrooms (PF-4/5 East)', labelHi: 'शौचालय (प्लेटफॉर्म 4/5)', labelMr: 'स्वच्छतागृह (प्लॅटफॉर्म 4/5)', type: 'washroom', floor: 'ground', x: 840, y: 195, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-waiting-gen', label: 'General Waiting Hall (PF-4)', labelHi: 'सामान्य प्रतीक्षालय (प्लेटफॉर्म 4)', labelMr: 'सामान्य प्रतीक्षालय (प्लॅटफॉर्म 4)', type: 'waiting_room', floor: 'ground', x: 165, y: 230, isQrCheckpoint: false, isAccessible: true },

  { stationCode: 'PUNE', nodeKey: 'pune-pf5-w', label: 'PF-5 West Access', labelHi: 'प्लेटफॉर्म 5 पश्चिम', labelMr: 'प्लॅटफॉर्म 5 पश्चिम', type: 'platform', floor: 'ground', x: 290, y: 160, platformCode: 'PF-5', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf5-mid', label: 'Platform 5 (Central)', labelHi: 'प्लेटफॉर्म 5 (मध्य)', labelMr: 'प्लॅटफॉर्म 5 (मध्य)', type: 'platform', floor: 'ground', x: 500, y: 160, platformCode: 'PF-5', qrCode: 'RA-PUNE-PF5-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf5-e', label: 'PF-5 East Access', labelHi: 'प्लेटफॉर्म 5 पूर्व', labelMr: 'प्लॅटफॉर्म 5 पूर्व', type: 'platform', floor: 'ground', x: 700, y: 160, platformCode: 'PF-5', isQrCheckpoint: false, isAccessible: true },

  { stationCode: 'PUNE', nodeKey: 'pune-pf6-w', label: 'PF-6 West Access', labelHi: 'प्लेटफॉर्म 6 पश्चिम', labelMr: 'प्लॅटफॉर्म 6 पश्चिम', type: 'platform', floor: 'ground', x: 290, y: 90, platformCode: 'PF-6', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf6-mid', label: 'Platform 6 (Central)', labelHi: 'प्लेटफॉर्म 6 (मध्य)', labelMr: 'प्लॅटफॉर्म 6 (मध्य)', type: 'platform', floor: 'ground', x: 500, y: 90, platformCode: 'PF-6', qrCode: 'RA-PUNE-PF6-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-pf6-e', label: 'PF-6 East Access', labelHi: 'प्लेटफॉर्म 6 पूर्व', labelMr: 'प्लॅटफॉर्म 6 पूर्व', type: 'platform', floor: 'ground', x: 700, y: 90, platformCode: 'PF-6', isQrCheckpoint: false, isAccessible: true },

  // ---- PUNE JUNCTION: Foot Overbridge Level (West FOB & East FOB) ----
  { stationCode: 'PUNE', nodeKey: 'pune-fobw-pf1', label: 'West FOB — PF-1 Landing', labelHi: 'पश्चिम एफओबी — PF-1', labelMr: 'पश्चिम एफओबी — PF-1', type: 'lift', floor: 'fob', x: 290, y: 440, qrCode: 'RA-PUNE-FOBW-01', isQrCheckpoint: true, isAccessible: true, description: 'Accessible Lift, Ramp & Staircase landing above PF-1.' },
  { stationCode: 'PUNE', nodeKey: 'pune-fobw-pf23', label: 'West FOB — PF-2/3 Landing', labelHi: 'पश्चिम एफओबी — PF-2/3', labelMr: 'पश्चिम एफओबी — PF-2/3', type: 'fob', floor: 'fob', x: 290, y: 340, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-fobw-pf45', label: 'West FOB — PF-4/5 Landing', labelHi: 'पश्चिम एफओबी — PF-4/5', labelMr: 'पश्चिम एफओबी — PF-4/5', type: 'fob', floor: 'fob', x: 290, y: 195, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-fobw-pf6', label: 'West FOB — PF-6 Landing', labelHi: 'पश्चिम एफओबी — PF-6', labelMr: 'पश्चिम एफओबी — PF-6', type: 'ramp', floor: 'fob', x: 290, y: 95, isQrCheckpoint: false, isAccessible: true },

  { stationCode: 'PUNE', nodeKey: 'pune-fobe-pf1', label: 'East FOB — PF-1 Escalator', labelHi: 'पूर्वी एफओबी — PF-1 एस्केलेटर', labelMr: 'पूर्व एफओबी — PF-1 एस्केलेटर', type: 'escalator', floor: 'fob', x: 700, y: 440, qrCode: 'RA-PUNE-FOBE-01', isQrCheckpoint: true, isAccessible: true, description: 'Escalator, Lift & Stairs serving PF-1 East.' },
  { stationCode: 'PUNE', nodeKey: 'pune-fobe-pf23', label: 'East FOB — PF-2/3 Landing', labelHi: 'पूर्वी एफओबी — PF-2/3', labelMr: 'पूर्व एफओबी — PF-2/3', type: 'fob', floor: 'fob', x: 700, y: 340, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-fobe-pf45', label: 'East FOB — PF-4/5 Landing', labelHi: 'पूर्वी एफओबी — PF-4/5', labelMr: 'पूर्व एफओबी — PF-4/5', type: 'stairs', floor: 'fob', x: 700, y: 195, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'PUNE', nodeKey: 'pune-fobe-pf6', label: 'East FOB — PF-6 Landing', labelHi: 'पूर्वी एफओबी — PF-6', labelMr: 'पूर्व एफओबी — PF-6', type: 'fob', floor: 'fob', x: 700, y: 95, isQrCheckpoint: false, isAccessible: true },

  // ---- DADAR CENTRAL (Secondary Selectable Station) ----
  { stationCode: 'DR', nodeKey: 'dr-ent-main', label: 'Dadar East Entrance', labelHi: 'दादर पूर्व प्रवेश', labelMr: 'दादर पूर्व प्रवेशद्वार', type: 'entrance', floor: 'ground', x: 500, y: 500, qrCode: 'RA-DR-ENT-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-exit-west', label: 'West Exit (Skywalk)', labelHi: 'पश्चिम निकास (स्कायवॉक)', labelMr: 'पश्चिम निकास (स्कायवॉक)', type: 'exit', floor: 'ground', x: 500, y: 40, qrCode: 'RA-DR-EXIT-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-concourse', label: 'East Concourse & Help Desk', labelHi: 'पूर्वी कॉनकोर्स एवं सहायता', labelMr: 'पूर्व कॉनकोर्स व मदत केंद्र', type: 'help_desk', floor: 'ground', x: 500, y: 440, qrCode: 'RA-DR-CON-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-ticket', label: 'Ticket Counters', labelHi: 'टिकट काउंटर', labelMr: 'तिकीट काउंटर', type: 'ticket_counter', floor: 'ground', x: 690, y: 465, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-food', label: 'Refreshment Stall', labelHi: 'जलपान कक्ष', labelMr: 'अल्पोपहार स्टॉल', type: 'food_court', floor: 'ground', x: 820, y: 440, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-wash', label: 'Accessible Washroom', labelHi: 'सुलभ शौचालय', labelMr: 'स्वच्छतागृह', type: 'washroom', floor: 'ground', x: 185, y: 440, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-medical', label: 'Emergency Medical Room', labelHi: 'चिकित्सा कक्ष', labelMr: 'वैद्यकीय कक्ष', type: 'medical', floor: 'ground', x: 320, y: 465, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf1-mid', label: 'Platform 1 (Central)', labelHi: 'प्लेटफॉर्म 1', labelMr: 'प्लॅटफॉर्म 1', type: 'platform', floor: 'ground', x: 500, y: 370, platformCode: 'PF-1', qrCode: 'RA-DR-PF1-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf1-w', label: 'PF-1 Bridge Access', labelHi: 'PF-1 ब्रिज मार्ग', labelMr: 'PF-1 ब्रिज मार्ग', type: 'platform', floor: 'ground', x: 310, y: 370, platformCode: 'PF-1', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf1-e', label: 'PF-1 East Escalator', labelHi: 'PF-1 एस्केलेटर', labelMr: 'PF-1 एस्केलेटर', type: 'platform', floor: 'ground', x: 690, y: 370, platformCode: 'PF-1', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf2-mid', label: 'Platform 2 (Central)', labelHi: 'प्लेटफॉर्म 2', labelMr: 'प्लॅटफॉर्म 2', type: 'platform', floor: 'ground', x: 500, y: 280, platformCode: 'PF-2', qrCode: 'RA-DR-PF2-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf2-w', label: 'PF-2 Bridge Access', labelHi: 'PF-2 ब्रिज मार्ग', labelMr: 'PF-2 ब्रिज मार्ग', type: 'platform', floor: 'ground', x: 310, y: 280, platformCode: 'PF-2', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf2-e', label: 'PF-2 East Access', labelHi: 'PF-2 पूर्व', labelMr: 'PF-2 पूर्व', type: 'platform', floor: 'ground', x: 690, y: 280, platformCode: 'PF-2', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf3-mid', label: 'Platform 3 (Central)', labelHi: 'प्लेटफॉर्म 3', labelMr: 'प्लॅटफॉर्म 3', type: 'platform', floor: 'ground', x: 500, y: 190, platformCode: 'PF-3', qrCode: 'RA-DR-PF3-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf3-w', label: 'PF-3 Bridge Access', labelHi: 'PF-3 ब्रिज मार्ग', labelMr: 'PF-3 ब्रिज मार्ग', type: 'platform', floor: 'ground', x: 310, y: 190, platformCode: 'PF-3', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf4-mid', label: 'Platform 4 (Central)', labelHi: 'प्लेटफॉर्म 4', labelMr: 'प्लॅटफॉर्म 4', type: 'platform', floor: 'ground', x: 500, y: 105, platformCode: 'PF-4', qrCode: 'RA-DR-PF4-01', isQrCheckpoint: true, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-pf4-w', label: 'PF-4 Bridge Access', labelHi: 'PF-4 ब्रिज मार्ग', labelMr: 'PF-4 ब्रिज मार्ग', type: 'platform', floor: 'ground', x: 310, y: 105, platformCode: 'PF-4', isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-fob-1', label: 'Main FOB — PF-1 Lift', labelHi: 'मुख्य एफओबी — PF-1 लिफ्ट', labelMr: 'मुख्य एफओबी — PF-1 लिफ्ट', type: 'lift', floor: 'fob', x: 310, y: 355, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-fob-2', label: 'Main FOB — PF-2 Landing', labelHi: 'मुख्य एफओबी — PF-2', labelMr: 'मुख्य एफओबी — PF-2', type: 'fob', floor: 'fob', x: 310, y: 265, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-fob-3', label: 'Main FOB — PF-3 Landing', labelHi: 'मुख्य एफओबी — PF-3', labelMr: 'मुख्य एफओबी — PF-3', type: 'fob', floor: 'fob', x: 310, y: 175, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-fob-4', label: 'Main FOB — PF-4 Landing', labelHi: 'मुख्य एफओबी — PF-4', labelMr: 'मुख्य एफओबी — PF-4', type: 'fob', floor: 'fob', x: 310, y: 95, isQrCheckpoint: false, isAccessible: true },
  { stationCode: 'DR', nodeKey: 'dr-waiting', label: 'Waiting Hall (PF-3)', labelHi: 'प्रतीक्षालय (PF-3)', labelMr: 'प्रतीक्षालय (PF-3)', type: 'waiting_room', floor: 'ground', x: 740, y: 190, isQrCheckpoint: false, isAccessible: true },
];

function e(stationCode, edgeKey, fromNode, toNode, distanceMeters, pathType = 'walkway', isAccessible = true, isBlocked = false, blockedReason = '') {
  return {
    stationCode,
    edgeKey,
    fromNode,
    toNode,
    distanceMeters,
    pathType,
    isAccessible,
    bidirectional: true,
    estimatedSeconds: Math.round(distanceMeters / 1.25),
    isBlocked,
    blockedReason,
  };
}

export const seedEdges = [
  // ---- PUNE JUNCTION: Concourse & Amenities ----
  e('PUNE', 'pe-ent-con', 'pune-ent-main', 'pune-concourse-c', 18, 'walkway', true),
  e('PUNE', 'pe-con-wc', 'pune-concourse-w', 'pune-concourse-c', 46, 'walkway', true),
  e('PUNE', 'pe-con-ce', 'pune-concourse-c', 'pune-concourse-e', 44, 'walkway', true),
  e('PUNE', 'pe-ent-e', 'pune-ent-east', 'pune-concourse-e', 38, 'walkway', true),
  e('PUNE', 'pe-exit-s', 'pune-exit-south', 'pune-concourse-w', 36, 'walkway', true),
  e('PUNE', 'pe-tkt-c', 'pune-concourse-c', 'pune-ticket-main', 26, 'walkway', true),
  e('PUNE', 'pe-tkt-e', 'pune-ticket-main', 'pune-concourse-e', 24, 'walkway', true),
  e('PUNE', 'pe-prs-c', 'pune-concourse-c', 'pune-prs', 28, 'walkway', true),
  e('PUNE', 'pe-prs-w', 'pune-prs', 'pune-concourse-w', 24, 'walkway', true),
  e('PUNE', 'pe-wait-ac', 'pune-waiting-ac', 'pune-concourse-w', 26, 'walkway', true),
  e('PUNE', 'pe-food-e', 'pune-concourse-e', 'pune-food-court', 28, 'walkway', true),
  e('PUNE', 'pe-atm-e', 'pune-concourse-e', 'pune-atm', 18, 'walkway', true),

  // Concourse to PF-1
  e('PUNE', 'pe-cw-pf1w', 'pune-concourse-w', 'pune-pf1-w', 20, 'walkway', true),
  e('PUNE', 'pe-cc-wat', 'pune-concourse-c', 'pune-water-pf1', 14, 'walkway', true),
  e('PUNE', 'pe-wat-pf1m', 'pune-water-pf1', 'pune-pf1-mid', 6, 'walkway', true),
  e('PUNE', 'pe-ce-pf1e', 'pune-concourse-e', 'pune-pf1-e', 20, 'walkway', true),

  // Platform 1 longitudinal walk
  e('PUNE', 'pe-pf1-cl', 'pune-cloak', 'pune-pf1-w', 42, 'platform_walk', true),
  e('PUNE', 'pe-pf1-med1', 'pune-pf1-w', 'pune-medical', 28, 'platform_walk', true),
  e('PUNE', 'pe-pf1-med2', 'pune-medical', 'pune-pf1-mid', 18, 'platform_walk', true),
  e('PUNE', 'pe-pf1-pol1', 'pune-pf1-mid', 'pune-police', 18, 'platform_walk', true),
  e('PUNE', 'pe-pf1-pol2', 'pune-police', 'pune-pf1-e', 26, 'platform_walk', true),
  e('PUNE', 'pe-pf1-wash', 'pune-pf1-e', 'pune-wash-pf1', 28, 'platform_walk', true),

  // Platform 2-6 longitudinal walks
  e('PUNE', 'pe-pf2-wm', 'pune-pf2-w', 'pune-pf2-mid', 46, 'platform_walk', true),
  e('PUNE', 'pe-pf2-me', 'pune-pf2-mid', 'pune-pf2-e', 44, 'platform_walk', true),
  e('PUNE', 'pe-pf2-wat', 'pune-pf2-w', 'pune-water-pf2', 28, 'platform_walk', true),
  e('PUNE', 'pe-pf3-wat', 'pune-pf3-w', 'pune-water-pf2', 28, 'platform_walk', true),
  e('PUNE', 'pe-pf3-wm', 'pune-pf3-w', 'pune-pf3-mid', 46, 'platform_walk', true),
  e('PUNE', 'pe-pf3-me', 'pune-pf3-mid', 'pune-pf3-e', 44, 'platform_walk', true),
  e('PUNE', 'pe-pf4-gen', 'pune-waiting-gen', 'pune-pf4-w', 28, 'platform_walk', true),
  e('PUNE', 'pe-pf4-wm', 'pune-pf4-w', 'pune-pf4-mid', 46, 'platform_walk', true),
  e('PUNE', 'pe-pf4-me', 'pune-pf4-mid', 'pune-pf4-e', 44, 'platform_walk', true),
  e('PUNE', 'pe-pf4-wash', 'pune-pf4-e', 'pune-wash-pf4', 32, 'platform_walk', true),
  e('PUNE', 'pe-pf5-wash', 'pune-pf5-e', 'pune-wash-pf4', 32, 'platform_walk', true),
  e('PUNE', 'pe-pf5-wm', 'pune-pf5-w', 'pune-pf5-mid', 46, 'platform_walk', true),
  e('PUNE', 'pe-pf5-me', 'pune-pf5-mid', 'pune-pf5-e', 44, 'platform_walk', true),
  e('PUNE', 'pe-pf6-wm', 'pune-pf6-w', 'pune-pf6-mid', 46, 'platform_walk', true),
  e('PUNE', 'pe-pf6-me', 'pune-pf6-mid', 'pune-pf6-e', 44, 'platform_walk', true),
  e('PUNE', 'pe-exit-n', 'pune-pf6-mid', 'pune-exit-north', 16, 'walkway', true),

  // West Foot Overbridge vertical connectors (Lifts/Ramps = accessible, Stairs = non-accessible)
  e('PUNE', 'pe-fobw-1-lift', 'pune-pf1-w', 'pune-fobw-pf1', 12, 'lift', true),
  e('PUNE', 'pe-fobw-2-lift', 'pune-pf2-w', 'pune-fobw-pf23', 14, 'lift', true),
  e('PUNE', 'pe-fobw-3-stair', 'pune-pf3-w', 'pune-fobw-pf23', 10, 'stairs', false, true, 'Routine structural railing maintenance (Use West Lift or East FOB)'),
  e('PUNE', 'pe-fobw-3-ramp', 'pune-pf3-w', 'pune-fobw-pf23', 18, 'ramp', true),
  e('PUNE', 'pe-fobw-4-lift', 'pune-pf4-w', 'pune-fobw-pf45', 14, 'lift', true),
  e('PUNE', 'pe-fobw-5-ramp', 'pune-pf5-w', 'pune-fobw-pf45', 18, 'ramp', true),
  e('PUNE', 'pe-fobw-6-ramp', 'pune-pf6-w', 'pune-fobw-pf6', 16, 'ramp', true),

  // West FOB bridge horizontal deck
  e('PUNE', 'pe-fobw-span-1', 'pune-fobw-pf1', 'pune-fobw-pf23', 28, 'fob_bridge', true),
  e('PUNE', 'pe-fobw-span-2', 'pune-fobw-pf23', 'pune-fobw-pf45', 34, 'fob_bridge', true),
  e('PUNE', 'pe-fobw-span-3', 'pune-fobw-pf45', 'pune-fobw-pf6', 28, 'fob_bridge', true),

  // East Foot Overbridge vertical connectors (Escalators, Stairs & Lifts)
  e('PUNE', 'pe-fobe-1-esc', 'pune-pf1-e', 'pune-fobe-pf1', 10, 'escalator', false),
  e('PUNE', 'pe-fobe-1-lift', 'pune-pf1-e', 'pune-fobe-pf1', 14, 'lift', true),
  e('PUNE', 'pe-fobe-2-stair', 'pune-pf2-e', 'pune-fobe-pf23', 10, 'stairs', false),
  e('PUNE', 'pe-fobe-2-lift', 'pune-pf2-e', 'pune-fobe-pf23', 15, 'lift', true),
  e('PUNE', 'pe-fobe-3-esc', 'pune-pf3-e', 'pune-fobe-pf23', 10, 'escalator', false),
  e('PUNE', 'pe-fobe-3-lift', 'pune-pf3-e', 'pune-fobe-pf23', 15, 'lift', true),
  e('PUNE', 'pe-fobe-4-stair', 'pune-pf4-e', 'pune-fobe-pf45', 10, 'stairs', false),
  e('PUNE', 'pe-fobe-4-lift', 'pune-pf4-e', 'pune-fobe-pf45', 15, 'lift', true),
  e('PUNE', 'pe-fobe-5-esc', 'pune-pf5-e', 'pune-fobe-pf45', 10, 'escalator', false),
  e('PUNE', 'pe-fobe-6-stair', 'pune-pf6-e', 'pune-fobe-pf6', 10, 'stairs', false),
  e('PUNE', 'pe-fobe-6-lift', 'pune-pf6-e', 'pune-fobe-pf6', 15, 'lift', true),

  // East FOB bridge horizontal deck
  e('PUNE', 'pe-fobe-span-1', 'pune-fobe-pf1', 'pune-fobe-pf23', 28, 'fob_bridge', true),
  e('PUNE', 'pe-fobe-span-2', 'pune-fobe-pf23', 'pune-fobe-pf45', 34, 'fob_bridge', true),
  e('PUNE', 'pe-fobe-span-3', 'pune-fobe-pf45', 'pune-fobe-pf6', 28, 'fob_bridge', true),

  // ---- DADAR CENTRAL ----
  e('DR', 'de-ent-con', 'dr-ent-main', 'dr-concourse', 18, 'walkway', true),
  e('DR', 'de-con-tkt', 'dr-concourse', 'dr-ticket', 34, 'walkway', true),
  e('DR', 'de-tkt-food', 'dr-ticket', 'dr-food', 26, 'walkway', true),
  e('DR', 'de-con-med', 'dr-concourse', 'dr-medical', 30, 'walkway', true),
  e('DR', 'de-med-wash', 'dr-medical', 'dr-wash', 26, 'walkway', true),
  e('DR', 'de-con-pf1', 'dr-concourse', 'dr-pf1-mid', 18, 'walkway', true),
  e('DR', 'de-pf1-wm', 'dr-pf1-w', 'dr-pf1-mid', 38, 'platform_walk', true),
  e('DR', 'de-pf1-me', 'dr-pf1-mid', 'dr-pf1-e', 38, 'platform_walk', true),
  e('DR', 'de-pf2-wm', 'dr-pf2-w', 'dr-pf2-mid', 38, 'platform_walk', true),
  e('DR', 'de-pf2-me', 'dr-pf2-mid', 'dr-pf2-e', 38, 'platform_walk', true),
  e('DR', 'de-pf3-wm', 'dr-pf3-w', 'dr-pf3-mid', 38, 'platform_walk', true),
  e('DR', 'de-pf3-wait', 'dr-pf3-mid', 'dr-waiting', 44, 'platform_walk', true),
  e('DR', 'de-pf4-wm', 'dr-pf4-w', 'dr-pf4-mid', 38, 'platform_walk', true),
  e('DR', 'de-pf4-exit', 'dr-pf4-mid', 'dr-exit-west', 20, 'walkway', true),
  e('DR', 'de-fob-1-lift', 'dr-pf1-w', 'dr-fob-1', 12, 'lift', true),
  e('DR', 'de-fob-2-stair', 'dr-pf2-w', 'dr-fob-2', 10, 'stairs', false),
  e('DR', 'de-fob-2-lift', 'dr-pf2-w', 'dr-fob-2', 14, 'lift', true),
  e('DR', 'de-fob-3-lift', 'dr-pf3-w', 'dr-fob-3', 14, 'lift', true),
  e('DR', 'de-fob-4-lift', 'dr-pf4-w', 'dr-fob-4', 14, 'lift', true),
  e('DR', 'de-fob-12', 'dr-fob-1', 'dr-fob-2', 26, 'fob_bridge', true),
  e('DR', 'de-fob-23', 'dr-fob-2', 'dr-fob-3', 26, 'fob_bridge', true),
  e('DR', 'de-fob-34', 'dr-fob-3', 'dr-fob-4', 26, 'fob_bridge', true),
];

export const seedFacilities = [
  { stationCode: 'PUNE', facilityKey: 'pf-pune-ent-main', name: 'Main Entrance (Gate 1)', nameHi: 'मुख्य प्रवेश द्वार', nameMr: 'मुख्य प्रवेशद्वार', type: 'entrance', floor: 'ground', nodeKey: 'pune-ent-main', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Primary portico entry with ramp and security screening.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-exit-south', name: 'South Exit (Cab Bay)', nameHi: 'दक्षिण निकास', nameMr: 'दक्षिण निकास', type: 'exit', floor: 'ground', nodeKey: 'pune-exit-south', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Pickup zone for cabs and city buses.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-exit-north', name: 'North Exit (Tadiwala Rd)', nameHi: 'उत्तर निकास', nameMr: 'उत्तर निकास', type: 'exit', floor: 'ground', nodeKey: 'pune-exit-north', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Direct exit from PF-6 side to Tadiwala Road.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-ticket-main', name: 'Unreserved Ticket Counter', nameHi: 'अनारक्षित टिकट काउंटर', nameMr: 'अनारक्षित तिकीट काउंटर', type: 'ticket_counter', floor: 'ground', nodeKey: 'pune-ticket-main', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'UTS counters 1–8 and automatic ticket vending machines.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-prs', name: 'PRS Reservation Office', nameHi: 'आरक्षण कार्यालय', nameMr: 'आरक्षण कार्यालय', type: 'reservation', floor: 'ground', nodeKey: 'pune-prs', isAccessible: true, wheelchairFriendly: true, hours: '08:00 – 20:00', description: 'Reserved tickets, Tatkal, and cancellation desk.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-help', name: 'Passenger Help Desk', nameHi: 'यात्री सहायता केंद्र', nameMr: 'प्रवासी मदत केंद्र', type: 'help_desk', floor: 'ground', nodeKey: 'pune-concourse-c', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Enquiry, wheelchair booking, and lost & found.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-wait-ac', name: 'AC Waiting Room', nameHi: 'एसी प्रतीक्षालय', nameMr: 'एसी प्रतीक्षालय', type: 'waiting_room', floor: 'ground', nodeKey: 'pune-waiting-ac', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Comfortable AC lounge with seating and mobile charging.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-wait-gen', name: 'General Waiting Hall', nameHi: 'सामान्य प्रतीक्षालय', nameMr: 'सामान्य प्रतीक्षालय', type: 'waiting_room', floor: 'ground', nodeKey: 'pune-waiting-gen', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Seating hall adjacent to Platform 4.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-food', name: 'Food Plaza & Refreshments', nameHi: 'फूड प्लाजा', nameMr: 'फूड प्लाझा', type: 'food_court', floor: 'ground', nodeKey: 'pune-food-court', isAccessible: true, wheelchairFriendly: true, hours: '05:00 – 23:30', description: 'IRCTC Jan Aahar, tea, coffee, and hot meals.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-wash-1', name: 'Washrooms (PF-1 East)', nameHi: 'शौचालय (PF-1)', nameMr: 'स्वच्छतागृह (PF-1)', type: 'washroom', floor: 'ground', nodeKey: 'pune-wash-pf1', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Clean restrooms with accessible Divyangjan booth.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-wash-4', name: 'Washrooms (PF-4/5 East)', nameHi: 'शौचालय (PF-4/5)', nameMr: 'स्वच्छतागृह (PF-4/5)', type: 'washroom', floor: 'ground', nodeKey: 'pune-wash-pf4', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Island platform restrooms serving PF-4 and PF-5.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-medical', name: 'Medical Aid Room', nameHi: 'प्राथमिक चिकित्सा कक्ष', nameMr: 'प्रथमोपचार कक्ष', type: 'medical', floor: 'ground', nodeKey: 'pune-medical', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Emergency first-aid and wheelchair station.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-police', name: 'RPF Assistance Booth', nameHi: 'आरपीएफ सहायता बूथ', nameMr: 'आरपीएफ मदत केंद्र', type: 'police', floor: 'ground', nodeKey: 'pune-police', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Security support desk (Dial 182 for emergency).', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-cloak', name: 'Cloak Room & Luggage', nameHi: 'क्लॉक रूम', nameMr: 'क्लॉक रूम', type: 'cloak_room', floor: 'ground', nodeKey: 'pune-cloak', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Safe left-luggage storage facility.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-water-1', name: 'Drinking Water Booth (PF-1)', nameHi: 'पेयजल बूथ (PF-1)', nameMr: 'पिण्याचे पाणी (PF-1)', type: 'water_booth', floor: 'ground', nodeKey: 'pune-water-pf1', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Chilled RO drinking water.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-water-2', name: 'Drinking Water Booth (PF-2/3)', nameHi: 'पेयजल बूथ (PF-2/3)', nameMr: 'पिण्याचे पाणी (PF-2/3)', type: 'water_booth', floor: 'ground', nodeKey: 'pune-water-pf2', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'RO water cooler on island platform 2/3.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-lift-w', name: 'West FOB Lift', nameHi: 'पश्चिम एफओबी लिफ्ट', nameMr: 'पश्चिम एफओबी लिफ्ट', type: 'lift', floor: 'fob', nodeKey: 'pune-fobw-pf1', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Step-free elevator connecting PF-1 through PF-6 via West FOB.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-esc-e', name: 'East FOB Escalator', nameHi: 'पूर्वी एफओबी एस्केलेटर', nameMr: 'पूर्व एफओबी एस्केलेटर', type: 'escalator', floor: 'fob', nodeKey: 'pune-fobe-pf1', isAccessible: false, wheelchairFriendly: false, hours: '05:00 – 23:00', description: 'Motorized escalator at East Foot Overbridge.', status: 'open' },
  { stationCode: 'PUNE', facilityKey: 'pf-pune-atm', name: 'ATM & Digital Kiosk', nameHi: 'एटीएम कियोस्क', nameMr: 'एटीएम किऑस्क', type: 'atm', floor: 'ground', nodeKey: 'pune-atm', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Cash withdrawal & station info kiosk.', status: 'open' },
  // Dadar
  { stationCode: 'DR', facilityKey: 'pf-dr-ticket', name: 'Ticket Counters', nameHi: 'टिकट काउंटर', nameMr: 'तिकीट काउंटर', type: 'ticket_counter', floor: 'ground', nodeKey: 'dr-ticket', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'East entrance ticket counters.', status: 'open' },
  { stationCode: 'DR', facilityKey: 'pf-dr-food', name: 'Refreshment Stall', nameHi: 'जलपान कक्ष', nameMr: 'अल्पोपहार स्टॉल', type: 'food_court', floor: 'ground', nodeKey: 'dr-food', isAccessible: true, wheelchairFriendly: true, hours: '05:30 – 23:00', description: 'Snacks, beverages, and packed meals.', status: 'open' },
  { stationCode: 'DR', facilityKey: 'pf-dr-wash', name: 'Accessible Washroom', nameHi: 'सुलभ शौचालय', nameMr: 'स्वच्छतागृह', type: 'washroom', floor: 'ground', nodeKey: 'dr-wash', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Clean restrooms near medical room.', status: 'open' },
  { stationCode: 'DR', facilityKey: 'pf-dr-medical', name: 'Emergency Medical Room', nameHi: 'चिकित्सा कक्ष', nameMr: 'वैद्यकीय कक्ष', type: 'medical', floor: 'ground', nodeKey: 'dr-medical', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'First-aid & stretcher assistance.', status: 'open' },
  { stationCode: 'DR', facilityKey: 'pf-dr-waiting', name: 'Waiting Hall (PF-3)', nameHi: 'प्रतीक्षालय', nameMr: 'प्रतीक्षालय', type: 'waiting_room', floor: 'ground', nodeKey: 'dr-waiting', isAccessible: true, wheelchairFriendly: true, hours: '24 Hours', description: 'Passenger seating lounge on PF-3.', status: 'open' },
];

export const seedTrains = [
  { stationCode: 'PUNE', trainNumber: '12124', name: 'Deccan Queen Express', origin: 'Pune Jn', destination: 'Mumbai CSMT', scheduledArrival: '--', scheduledDeparture: '07:15', expectedArrival: '--', expectedDeparture: '07:15', delayMinutes: 0, platformCode: 'PF-1', status: 'boarding', coachPosition: 'ENG-D1-D2-C1-C10-PC-E1-SLR', trainType: 'Superfast Chair Car', minutesToDeparture: 8, isSampleData: true },
  { stationCode: 'PUNE', trainNumber: '11007', name: 'Deccan Express', origin: 'Mumbai CSMT', destination: 'Pune Jn', scheduledArrival: '11:05', scheduledDeparture: '11:15', expectedArrival: '11:20', expectedDeparture: '11:30', delayMinutes: 15, platformCode: 'PF-3', previousPlatform: 'PF-2', status: 'platform_changed', coachPosition: 'ENG-GEN-D1-D8-C1-C4-GEN-SLR', trainType: 'Express', minutesToDeparture: 19, isSampleData: true },
  { stationCode: 'PUNE', trainNumber: '12127', name: 'Mumbai Intercity Express', origin: 'Mumbai CSMT', destination: 'Pune Jn', scheduledArrival: '09:57', scheduledDeparture: '10:15', expectedArrival: '09:57', expectedDeparture: '10:15', delayMinutes: 0, platformCode: 'PF-2', status: 'on_time', coachPosition: 'ENG-GEN-D1-D6-C1-C3-SLR', trainType: 'Intercity Superfast', minutesToDeparture: 34, isSampleData: true },
  { stationCode: 'PUNE', trainNumber: '12113', name: 'Nagpur Garib Rath Express', origin: 'Pune Jn', destination: 'Nagpur Jn', scheduledArrival: '--', scheduledDeparture: '17:35', expectedArrival: '--', expectedDeparture: '18:00', delayMinutes: 25, platformCode: 'PF-5', status: 'delayed', coachPosition: 'ENG-G1-G16-SLR', trainType: 'Garib Rath AC', minutesToDeparture: 48, isSampleData: true },
  { stationCode: 'PUNE', trainNumber: '11029', name: 'Koyna Express', origin: 'Mumbai CSMT', destination: 'Kolhapur SCSMT', scheduledArrival: '12:40', scheduledDeparture: '12:50', expectedArrival: '12:40', expectedDeparture: '12:50', delayMinutes: 0, platformCode: 'PF-4', status: 'on_time', coachPosition: 'ENG-GEN-D1-D10-C1-C2-GEN-SLR', trainType: 'Express', minutesToDeparture: 62, isSampleData: true },
  { stationCode: 'PUNE', trainNumber: '01566', name: 'Pune–Lonavala Suburban Local', origin: 'Pune Jn', destination: 'Lonavala', scheduledArrival: '--', scheduledDeparture: '13:05', expectedArrival: '--', expectedDeparture: '13:05', delayMinutes: 0, platformCode: 'PF-6', status: 'on_time', coachPosition: 'EMU-GEN-LADIES-FC-DIVYANG', trainType: 'EMU Local', minutesToDeparture: 14, isSampleData: true },
  // Dadar
  { stationCode: 'DR', trainNumber: '12123', name: 'Deccan Queen Express', origin: 'Mumbai CSMT', destination: 'Pune Jn', scheduledArrival: '17:23', scheduledDeparture: '17:25', expectedArrival: '17:23', expectedDeparture: '17:25', delayMinutes: 0, platformCode: 'PF-4', status: 'on_time', coachPosition: 'ENG-E1-C1-C10-D1-D2-SLR', trainType: 'Superfast Chair Car', minutesToDeparture: 12, isSampleData: true },
  { stationCode: 'DR', trainNumber: '12109', name: 'Panchavati Express', origin: 'Mumbai CSMT', destination: 'Manmad Jn', scheduledArrival: '18:27', scheduledDeparture: '18:30', expectedArrival: '18:42', expectedDeparture: '18:45', delayMinutes: 15, platformCode: 'PF-3', status: 'delayed', coachPosition: 'ENG-GEN-D1-D8-C1-C3-SLR', trainType: 'Superfast Express', minutesToDeparture: 28, isSampleData: true },
  { stationCode: 'DR', trainNumber: '95214', name: 'Kalyan Fast Local', origin: 'Mumbai CSMT', destination: 'Kalyan Jn', scheduledArrival: '18:04', scheduledDeparture: '18:05', expectedArrival: '18:04', expectedDeparture: '18:05', delayMinutes: 0, platformCode: 'PF-2', status: 'boarding', coachPosition: 'EMU-GEN-FC-LADIES-DIVYANG', trainType: 'Suburban Fast', minutesToDeparture: 5, isSampleData: true },
];

export const seedAlerts = [
  {
    stationCode: 'PUNE',
    title: 'Platform Change: 11007 Deccan Express',
    titleHi: 'प्लेटफॉर्म परिवर्तन: 11007 डेक्कन एक्सप्रेस',
    titleMr: 'प्लॅटफॉर्म बदल: 11007 डेक्कन एक्सप्रेस',
    message: 'Train 11007 Deccan Express (Sample Data) has been shifted from Platform 2 to Platform 3. Passengers may use West FOB Lift or East FOB Escalator.',
    messageHi: 'ट्रेन 11007 डेक्कन एक्सप्रेस (नमूना डेटा) को प्लेटफॉर्म 2 से प्लेटफॉर्म 3 पर स्थानांतरित किया गया है।',
    messageMr: 'गाडी 11007 डेक्कन एक्सप्रेस (नमुना माहिती) प्लॅटफॉर्म 2 वरून प्लॅटफॉर्म 3 वर हलवली आहे.',
    type: 'platform_change',
    severity: 'warning',
    relatedTrainNumber: '11007',
    oldPlatform: 'PF-2',
    newPlatform: 'PF-3',
    active: true,
    createdBy: 'Station Operations (Demo)',
  },
  {
    stationCode: 'PUNE',
    title: 'Temporary Path Closure: West FOB PF-3 Stairs',
    titleHi: 'अस्थायी मार्ग बंद: पश्चिम एफओबी PF-3 सीढ़ियाँ',
    titleMr: 'तात्पुरता मार्ग बंद: पश्चिम एफओबी PF-3 पायऱ्या',
    message: 'West Foot Overbridge staircase near Platform 3 is closed for railing inspection. A* routing automatically redirects passengers via the adjacent Wheelchair Ramp or East FOB.',
    messageHi: 'प्लेटफॉर्म 3 के पास पश्चिम एफओबी की सीढ़ियाँ रखरखाव के लिए बंद हैं। कृपया रैंप या पूर्वी एफओबी का उपयोग करें।',
    messageMr: 'प्लॅटफॉर्म 3 जवळील पश्चिम एफओबी पायऱ्या देखभालीसाठी बंद आहेत. कृपया रॅम्प किंवा पूर्व एफओबी वापरा.',
    type: 'path_blocked',
    severity: 'warning',
    active: true,
    createdBy: 'Engineering Desk (Demo)',
  },
  {
    stationCode: 'PUNE',
    title: 'Delay Notice: 12113 Nagpur Garib Rath',
    titleHi: 'विलंब सूचना: 12113 नागपुर गरीब रथ',
    titleMr: 'उशीर सूचना: 12113 नागपूर गरीब रथ',
    message: 'Train 12113 Nagpur Garib Rath Express (Sample Data) is running 25 minutes behind schedule. Expected departure from PF-5 at 18:00.',
    messageHi: 'ट्रेन 12113 नागपुर गरीब रथ (नमूना डेटा) 25 मिनट देरी से चल रही है।',
    messageMr: 'गाडी 12113 नागपूर गरीब रथ (नमुना माहिती) 25 मिनिटे उशिराने धावत आहे.',
    type: 'delay',
    severity: 'info',
    relatedTrainNumber: '12113',
    active: true,
    createdBy: 'Station Operations (Demo)',
  },
  {
    stationCode: 'DR',
    title: 'Delay Notice: 12109 Panchavati Express',
    titleHi: 'विलंब सूचना: 12109 पंचवटी एक्सप्रेस',
    titleMr: 'उशीर सूचना: 12109 पंचवटी एक्सप्रेस',
    message: 'Train 12109 Panchavati Express (Sample Data) is delayed by 15 minutes. Expected on PF-3 at 18:45.',
    messageHi: 'ट्रेन 12109 पंचवटी एक्सप्रेस 15 मिनट देरी से चल रही है।',
    messageMr: 'गाडी 12109 पंचवटी एक्सप्रेस 15 मिनिटे उशिराने आहे.',
    type: 'delay',
    severity: 'info',
    relatedTrainNumber: '12109',
    active: true,
    createdBy: 'Station Operations (Demo)',
  },
];

export const seedBlockedPaths = [
  {
    stationCode: 'PUNE',
    edgeKey: 'pe-fobw-3-stair',
    fromNode: 'pune-pf3-w',
    toNode: 'pune-fobw-pf23',
    fromLabel: 'PF-3 West Access',
    toLabel: 'West FOB — PF-2/3 Landing',
    reason: 'Routine structural railing maintenance (Use West Ramp/Lift or East FOB)',
    active: true,
    blockedBy: 'Station Administrator',
    blockedAt: new Date(Date.now() - 1000 * 60 * 95),
    unblockedAt: null,
  },
];

export const seedEmergencies = [
  {
    stationCode: 'PUNE',
    reporterId: 'demo-passenger-2',
    reporterName: 'Meera Deshmukh',
    contactPhone: '+91 98221 44556',
    category: 'accessibility_help',
    locationNodeKey: 'pune-ent-main',
    locationLabel: 'Main Entrance (Gate 1)',
    description: 'Requesting wheelchair assistance to reach Platform 4 for Train 11029 Koyna Express (Sample Report).',
    status: 'acknowledged',
    priority: 'high',
    adminNotes: 'Assigned demo porter team from PF-1 Medical Room.',
  },
  {
    stationCode: 'PUNE',
    reporterId: 'guest',
    reporterName: 'Rohan Joshi',
    contactPhone: '+91 98500 22334',
    category: 'lost_person',
    locationNodeKey: 'pune-pf2-mid',
    locationLabel: 'Platform 2 (Central)',
    description: 'Senior citizen separated from family near Coach C1 (Sample Report for Admin Portal demo).',
    status: 'open',
    priority: 'critical',
    adminNotes: '',
  },
];

export const seedNotifications = [
  {
    userId: null,
    stationCode: 'PUNE',
    title: 'Welcome to RailAssist (Demo Mode)',
    message: 'Scan QR checkpoints at Pune Junction or select a starting point manually for A* indoor navigation.',
    type: 'system',
    severity: 'info',
    readBy: [],
  },
  {
    userId: null,
    stationCode: 'PUNE',
    title: 'Platform Changed: Train 11007',
    message: 'Deccan Express shifted from PF-2 to PF-3 (Sample railway data).',
    type: 'platform_change',
    severity: 'warning',
    readBy: [],
  },
];
