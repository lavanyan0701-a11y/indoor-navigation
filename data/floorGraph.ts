import { Language } from './translations';

export type RoomId =
  | 'entrance'
  | 'room-101'
  | 'room-102'
  | 'room-103'
  | 'lab-1'
  | 'lab-2'
  | 'library'
  | 'staff-room'
  | 'washroom'
  | 'canteen';

export type JunctionId =
  | 'j-south-center'
  | 'j-sw-101'
  | 'j-sw'
  | 'j-west-lower'
  | 'j-west-upper'
  | 'j-nw'
  | 'j-nw-lab1'
  | 'j-north-center'
  | 'j-ne-lab2'
  | 'j-ne'
  | 'j-east-mid'
  | 'j-se'
  | 'j-se-canteen';

export type NodeId = RoomId | JunctionId;

export type CorridorZone =
  | 'mainSouth'
  | 'northWing'
  | 'westWing'
  | 'eastWing'
  | 'centralWalkway';

export interface GraphNode {
  id: NodeId;
  x: number;
  y: number;
  type: 'room' | 'junction';
}

export interface GraphEdge {
  from: NodeId;
  to: NodeId;
  distance: number; // meters
  corridor: CorridorZone;
}

export type RoomIconType =
  | 'entrance'
  | 'classroom'
  | 'lab'
  | 'library'
  | 'staff'
  | 'washroom'
  | 'canteen';

export interface RoomInfo {
  id: RoomId;
  name: Record<Language, string>;
  shortLabel: Record<Language, string>;
  description: Record<Language, string>;
  icon: RoomIconType;
  aliases: string[];
  box: { x: number; y: number; width: number; height: number };
  door: { x: number; y: number; side: 'top' | 'bottom' | 'left' | 'right' };
  colors: {
    fill: string;
    hoverFill: string;
    stroke: string;
    badgeBg: string;
    badgeText: string;
    iconBg: string;
    iconColor: string;
  };
}

export const ROOMS: RoomInfo[] = [
  {
    id: 'entrance',
    name: { en: 'Entrance', kn: 'ಪ್ರವೇಶದ್ವಾರ (Entrance)' },
    shortLabel: { en: 'Entrance', kn: 'ಪ್ರವೇಶದ್ವಾರ' },
    description: {
      en: 'Main CSE Block Ground Floor Lobby & QR Checkpoint',
      kn: 'ಸಿಎಸ್‌ಇ ಬ್ಲಾಕ್ ನೆಲ ಮಹಡಿಯ ಮುಖ್ಯ ಲಾಬಿ ಮತ್ತು QR ಕೇಂದ್ರ',
    },
    icon: 'entrance',
    aliases: ['entrance', 'main gate', 'lobby', 'entry', 'qr', 'start', 'ಪ್ರವೇಶ', 'ಪ್ರವೇಶದ್ವಾರ'],
    box: { x: 375, y: 445, width: 150, height: 85 },
    door: { x: 450, y: 445, side: 'top' },
    colors: {
      fill: '#DBEAFE',
      hoverFill: '#BFDBFE',
      stroke: '#2563EB',
      badgeBg: 'bg-blue-100',
      badgeText: 'text-blue-700',
      iconBg: '#2563EB',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'room-101',
    name: { en: 'Room 101', kn: 'ಕೊಠಡಿ 101 (Room 101)' },
    shortLabel: { en: 'Room 101', kn: 'ಕೊಠಡಿ 101' },
    description: {
      en: '1st Year CSE Lecture Hall',
      kn: 'ಪ್ರಥಮ ವರ್ಷದ ಸಿಎಸ್‌ಇ ತರಗತಿ ಕೊಠಡಿ',
    },
    icon: 'classroom',
    aliases: ['room 101', '101', 'class 101', 'classroom 101', 'ಕೊಠಡಿ 101'],
    box: { x: 205, y: 405, width: 145, height: 95 },
    door: { x: 275, y: 405, side: 'top' },
    colors: {
      fill: '#FEF3C7',
      hoverFill: '#FDE68A',
      stroke: '#D97706',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
      iconBg: '#D97706',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'room-102',
    name: { en: 'Room 102', kn: 'ಕೊಠಡಿ 102 (Room 102)' },
    shortLabel: { en: 'Room 102', kn: 'ಕೊಠಡಿ 102' },
    description: {
      en: '2nd Year CSE Smart Classroom',
      kn: 'ದ್ವಿತೀಯ ವರ್ಷದ ಸ್ಮಾರ್ಟ್ ತರಗತಿ ಕೊಠಡಿ',
    },
    icon: 'classroom',
    aliases: ['room 102', '102', 'class 102', 'classroom 102', 'ಕೊಠಡಿ 102'],
    box: { x: 25, y: 270, width: 120, height: 110 },
    door: { x: 145, y: 325, side: 'right' },
    colors: {
      fill: '#FCE7F3',
      hoverFill: '#FBCFE8',
      stroke: '#DB2777',
      badgeBg: 'bg-pink-100',
      badgeText: 'text-pink-800',
      iconBg: '#DB2777',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'room-103',
    name: { en: 'Room 103', kn: 'ಕೊಠಡಿ 103 (Room 103)' },
    shortLabel: { en: 'Room 103', kn: 'ಕೊಠಡಿ 103' },
    description: {
      en: '3rd Year Seminar & Lecture Hall',
      kn: 'ತೃತೀಯ ವರ್ಷದ ಸೆಮಿನಾರ್ ಮತ್ತು ತರಗತಿ ಕೊಠಡಿ',
    },
    icon: 'classroom',
    aliases: ['room 103', '103', 'class 103', 'classroom 103', 'ಕೊಠಡಿ 103'],
    box: { x: 25, y: 130, width: 120, height: 110 },
    door: { x: 145, y: 185, side: 'right' },
    colors: {
      fill: '#EDE9FE',
      hoverFill: '#DDD6FE',
      stroke: '#7C3AED',
      badgeBg: 'bg-violet-100',
      badgeText: 'text-violet-800',
      iconBg: '#7C3AED',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'lab-1',
    name: { en: 'Lab 1', kn: 'ಲ್ಯಾಬ್ 1 (Lab 1)' },
    shortLabel: { en: 'Lab 1', kn: 'ಲ್ಯಾಬ್ 1' },
    description: {
      en: 'Programming & Data Structures Lab',
      kn: 'ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಮತ್ತು ಡೇಟಾ ಸ್ಟ್ರಕ್ಚರ್ಸ್ ಲ್ಯಾಬ್',
    },
    icon: 'lab',
    aliases: ['lab 1', 'lab one', 'first lab', 'programming lab', 'ಲ್ಯಾಬ್ 1'],
    box: { x: 195, y: 20, width: 185, height: 95 },
    door: { x: 285, y: 115, side: 'bottom' },
    colors: {
      fill: '#CFFAFE',
      hoverFill: '#A5F3FC',
      stroke: '#0891B2',
      badgeBg: 'bg-cyan-100',
      badgeText: 'text-cyan-800',
      iconBg: '#0891B2',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'lab-2',
    name: { en: 'Lab 2', kn: 'ಲ್ಯಾಬ್ 2 (Lab 2)' },
    shortLabel: { en: 'Lab 2', kn: 'ಲ್ಯಾಬ್ 2' },
    description: {
      en: 'AI, Networks & Systems Lab',
      kn: 'ಎಐ, ನೆಟ್‌ವರ್ಕ್ಸ್ ಮತ್ತು ಸಿಸ್ಟಮ್ಸ್ ಲ್ಯಾಬ್',
    },
    icon: 'lab',
    aliases: ['lab 2', 'lab two', 'second lab', 'ai lab', 'ಲ್ಯಾಬ್ 2'],
    box: { x: 405, y: 20, width: 185, height: 95 },
    door: { x: 495, y: 115, side: 'bottom' },
    colors: {
      fill: '#E0E7FF',
      hoverFill: '#C7D2FE',
      stroke: '#4F46E5',
      badgeBg: 'bg-indigo-100',
      badgeText: 'text-indigo-800',
      iconBg: '#4F46E5',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'library',
    name: { en: 'Library', kn: 'ಗ್ರಂಥಾಲಯ (Library)' },
    shortLabel: { en: 'Library', kn: 'ಗ್ರಂಥಾಲಯ' },
    description: {
      en: 'Department Reference Library & Study Zone',
      kn: 'ವಿಭಾಗೀಯ ಗ್ರಂಥಾಲಯ ಮತ್ತು ಅಧ್ಯಯನ ವಲಯ',
    },
    icon: 'library',
    aliases: ['library', 'books', 'reading room', 'study', 'ಗ್ರಂಥಾಲಯ', 'ಲೈಬ್ರರಿ'],
    box: { x: 615, y: 20, width: 245, height: 95 },
    door: { x: 720, y: 115, side: 'bottom' },
    colors: {
      fill: '#D1FAE5',
      hoverFill: '#A7F3D0',
      stroke: '#059669',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
      iconBg: '#059669',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'staff-room',
    name: { en: 'Staff Room', kn: 'ಸಿಬ್ಬಂದಿ ಕೊಠಡಿ (Staff Room)' },
    shortLabel: { en: 'Staff Room', kn: 'ಸಿಬ್ಬಂದಿ ಕೊಠಡಿ' },
    description: {
      en: 'CSE Faculty Cabins & HOD Office',
      kn: 'ಸಿಎಸ್‌ಇ ಬೋಧಕ ಸಿಬ್ಬಂದಿ ಮತ್ತು ವಿಭಾಗ ಮುಖ್ಯಸ್ಥರ ಕೊಠಡಿ',
    },
    icon: 'staff',
    aliases: ['staff room', 'staff', 'faculty', 'hod', 'teachers', 'office', 'ಸಿಬ್ಬಂದಿ'],
    box: { x: 755, y: 175, width: 120, height: 110 },
    door: { x: 755, y: 230, side: 'left' },
    colors: {
      fill: '#FFEDD5',
      hoverFill: '#FED7AA',
      stroke: '#EA580C',
      badgeBg: 'bg-orange-100',
      badgeText: 'text-orange-800',
      iconBg: '#EA580C',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'washroom',
    name: { en: 'Washroom', kn: 'ಶೌಚಾಲಯ (Washroom)' },
    shortLabel: { en: 'Washroom', kn: 'ಶೌಚಾಲಯ' },
    description: {
      en: 'Restrooms & Drinking Water Station',
      kn: 'ಶೌಚಾಲಯ ಮತ್ತು ಕುಡಿಯುವ ನೀರಿನ ವ್ಯವಸ್ಥೆ',
    },
    icon: 'washroom',
    aliases: ['washroom', 'restroom', 'toilet', 'bathroom', 'wc', 'water', 'ಶೌಚಾಲಯ'],
    box: { x: 755, y: 320, width: 120, height: 100 },
    door: { x: 755, y: 370, side: 'left' },
    colors: {
      fill: '#CCFBF1',
      hoverFill: '#99F6E4',
      stroke: '#0D9488',
      badgeBg: 'bg-teal-100',
      badgeText: 'text-teal-800',
      iconBg: '#0D9488',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'canteen',
    name: { en: 'Canteen', kn: 'ಕ್ಯಾಂಟೀನ್ (Canteen)' },
    shortLabel: { en: 'Canteen', kn: 'ಕ್ಯಾಂಟೀನ್' },
    description: {
      en: 'Coffee, Snacks & Student Food Court',
      kn: 'ಕಾಫಿ, ತಿಂಡಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಆಹಾರ ವಿಭಾಗ',
    },
    icon: 'canteen',
    aliases: ['canteen', 'cafeteria', 'food', 'snacks', 'coffee', 'tea', 'ಕ್ಯಾಂಟೀನ್'],
    box: { x: 550, y: 405, width: 160, height: 105 },
    door: { x: 630, y: 405, side: 'top' },
    colors: {
      fill: '#FEE2E2',
      hoverFill: '#FECACA',
      stroke: '#E11D48',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-800',
      iconBg: '#E11D48',
      iconColor: '#FFFFFF',
    },
  },
];

export const ROOM_MAP: Record<RoomId, RoomInfo> = ROOMS.reduce(
  (acc, room) => {
    acc[room.id] = room;
    return acc;
  },
  {} as Record<RoomId, RoomInfo>
);

export const GRAPH_NODES: Record<NodeId, GraphNode> = {
  // 10 Room Nodes (located inside each room box, aligned orthogonally to door & junction)
  entrance: { id: 'entrance', x: 450, y: 485, type: 'room' },
  'room-101': { id: 'room-101', x: 275, y: 452, type: 'room' },
  'room-102': { id: 'room-102', x: 85, y: 325, type: 'room' },
  'room-103': { id: 'room-103', x: 85, y: 185, type: 'room' },
  'lab-1': { id: 'lab-1', x: 285, y: 68, type: 'room' },
  'lab-2': { id: 'lab-2', x: 495, y: 68, type: 'room' },
  library: { id: 'library', x: 720, y: 68, type: 'room' },
  'staff-room': { id: 'staff-room', x: 815, y: 230, type: 'room' },
  washroom: { id: 'washroom', x: 815, y: 370, type: 'room' },
  canteen: { id: 'canteen', x: 630, y: 455, type: 'room' },

  // 13 Corridor Junction Nodes (forming a true multi-path loop + central walkway)
  'j-south-center': { id: 'j-south-center', x: 450, y: 370, type: 'junction' },
  'j-sw-101': { id: 'j-sw-101', x: 275, y: 370, type: 'junction' },
  'j-sw': { id: 'j-sw', x: 180, y: 370, type: 'junction' },
  'j-west-lower': { id: 'j-west-lower', x: 180, y: 325, type: 'junction' },
  'j-west-upper': { id: 'j-west-upper', x: 180, y: 185, type: 'junction' },
  'j-nw': { id: 'j-nw', x: 180, y: 150, type: 'junction' },
  'j-nw-lab1': { id: 'j-nw-lab1', x: 285, y: 150, type: 'junction' },
  'j-north-center': { id: 'j-north-center', x: 450, y: 150, type: 'junction' },
  'j-ne-lab2': { id: 'j-ne-lab2', x: 495, y: 150, type: 'junction' },
  'j-ne': { id: 'j-ne', x: 720, y: 150, type: 'junction' },
  'j-east-mid': { id: 'j-east-mid', x: 720, y: 230, type: 'junction' },
  'j-se': { id: 'j-se', x: 720, y: 370, type: 'junction' },
  'j-se-canteen': { id: 'j-se-canteen', x: 630, y: 370, type: 'junction' },
};

// Undirected corridor edges (stored once, expanded bidirectionally in Dijkstra)
export const GRAPH_EDGES: GraphEdge[] = [
  // Room <-> Corridor connections
  { from: 'entrance', to: 'j-south-center', distance: 8, corridor: 'mainSouth' },
  { from: 'room-101', to: 'j-sw-101', distance: 6, corridor: 'mainSouth' },
  { from: 'room-102', to: 'j-west-lower', distance: 6, corridor: 'westWing' },
  { from: 'room-103', to: 'j-west-upper', distance: 6, corridor: 'westWing' },
  { from: 'lab-1', to: 'j-nw-lab1', distance: 6, corridor: 'northWing' },
  { from: 'lab-2', to: 'j-ne-lab2', distance: 6, corridor: 'northWing' },
  { from: 'library', to: 'j-ne', distance: 6, corridor: 'northWing' },
  { from: 'staff-room', to: 'j-east-mid', distance: 6, corridor: 'eastWing' },
  { from: 'washroom', to: 'j-se', distance: 6, corridor: 'eastWing' },
  { from: 'canteen', to: 'j-se-canteen', distance: 6, corridor: 'mainSouth' },

  // South Corridor (left to right)
  { from: 'j-sw', to: 'j-sw-101', distance: 6, corridor: 'mainSouth' },
  { from: 'j-sw-101', to: 'j-south-center', distance: 12, corridor: 'mainSouth' },
  { from: 'j-south-center', to: 'j-se-canteen', distance: 12, corridor: 'mainSouth' },
  { from: 'j-se-canteen', to: 'j-se', distance: 6, corridor: 'mainSouth' },

  // North Corridor (left to right)
  { from: 'j-nw', to: 'j-nw-lab1', distance: 7, corridor: 'northWing' },
  { from: 'j-nw-lab1', to: 'j-north-center', distance: 11, corridor: 'northWing' },
  { from: 'j-north-center', to: 'j-ne-lab2', distance: 3, corridor: 'northWing' },
  { from: 'j-ne-lab2', to: 'j-ne', distance: 15, corridor: 'northWing' },

  // West Corridor (top to bottom)
  { from: 'j-nw', to: 'j-west-upper', distance: 3, corridor: 'westWing' },
  { from: 'j-west-upper', to: 'j-west-lower', distance: 9, corridor: 'westWing' },
  { from: 'j-west-lower', to: 'j-sw', distance: 3, corridor: 'westWing' },

  // Central Atrium Walkway (north <-> south)
  { from: 'j-north-center', to: 'j-south-center', distance: 15, corridor: 'centralWalkway' },

  // East Corridor (top to bottom)
  { from: 'j-ne', to: 'j-east-mid', distance: 5, corridor: 'eastWing' },
  { from: 'j-east-mid', to: 'j-se', distance: 9, corridor: 'eastWing' },
];

/**
 * Matches a free-text or voice query (e.g. "Take me to Lab 1", "102", "library")
 * to one of the 10 CSE Ground Floor rooms.
 */
export function matchRoomFromQuery(rawQuery: string): RoomInfo | null {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/^(take me to|navigate to|go to|find|where is|directions to|show me)\s+/i, '')
    .replace(/[^a-z0-9\u0C80-\u0CFF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  // 1. Exact name or alias match
  for (const room of ROOMS) {
    if (
      room.name.en.toLowerCase() === cleaned ||
      room.shortLabel.en.toLowerCase() === cleaned ||
      room.aliases.some((alias) => alias.toLowerCase() === cleaned)
    ) {
      return room;
    }
  }

  // 2. Spoken number word normalization ("lab one" -> "lab 1", "room one zero one" -> "101")
  const normalized = cleaned
    .replace(/\bone\b/g, '1')
    .replace(/\btwo\b/g, '2')
    .replace(/\bto\b/g, '2')
    .replace(/\bthree\b/g, '3')
    .replace(/\bhundred and /g, '')
    .replace(/\s+/g, ' ');

  for (const room of ROOMS) {
    if (
      room.name.en.toLowerCase() === normalized ||
      room.aliases.some((alias) => alias.toLowerCase() === normalized)
    ) {
      return room;
    }
  }

  // 3. Substring containment match (longest alias first so "lab 1" beats "lab")
  const scoredMatches: { room: RoomInfo; score: number }[] = [];
  for (const room of ROOMS) {
    for (const alias of [room.name.en, ...room.aliases]) {
      const a = alias.toLowerCase();
      if (normalized.includes(a)) {
        scoredMatches.push({ room, score: a.length * 2 });
      } else if (a.includes(normalized) && normalized.length >= 2) {
        scoredMatches.push({ room, score: normalized.length });
      }
    }
  }

  if (scoredMatches.length === 0) return null;
  scoredMatches.sort((a, b) => b.score - a.score);
  return scoredMatches[0].room;
}
