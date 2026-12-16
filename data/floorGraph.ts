import { Language } from './translations';

export type RoomId =
  | 'entrance'
  | 'exit'
  | 'room-101'
  | 'room-102'
  | 'room-103'
  | 'room-301'
  | 'room-302'
  | 'lab-1'
  | 'lab-2'
  | 'library'
  | 'staff-room'
  | 'principal-office'
  | 'auditorium'
  | 'washroom'
  | 'canteen';

export type JunctionId =
  | 'j-south-center'
  | 'j-s-exit'
  | 'j-sw-101'
  | 'j-sw'
  | 'j-w-102'
  | 'j-w-103'
  | 'j-nw'
  | 'j-nw-lab1'
  | 'j-north-center'
  | 'j-n-301'
  | 'j-n-302'
  | 'j-ne'
  | 'j-ne-lib'
  | 'j-e-principal'
  | 'j-e-staff'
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
  | 'exit'
  | 'classroom'
  | 'lab'
  | 'library'
  | 'staff'
  | 'principal'
  | 'auditorium'
  | 'washroom'
  | 'canteen';

export interface RoomInfo {
  id: RoomId;
  name: Record<Language, string>;
  shortLabel: Record<Language, string>;
  floorLabel: Record<Language, string>;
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
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'Main CSE Block Lobby & QR Checkpoint',
      kn: 'ಸಿಎಸ್‌ಇ ಬ್ಲಾಕ್ ಮುಖ್ಯ ಲಾಬಿ ಮತ್ತು QR ಕೇಂದ್ರ',
    },
    icon: 'entrance',
    aliases: ['entrance', 'main gate', 'lobby', 'entry', 'qr', 'start', 'ಪ್ರವೇಶ', 'ಪ್ರವೇಶದ್ವಾರ'],
    box: { x: 350, y: 490, width: 120, height: 85 },
    door: { x: 410, y: 490, side: 'top' },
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
    id: 'exit',
    name: { en: 'Exit', kn: 'ನಿರ್ಗಮನ (Exit)' },
    shortLabel: { en: 'Exit', kn: 'ನಿರ್ಗಮನ' },
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'South Campus Exit Gate',
      kn: 'ದಕ್ಷಿಣ ಕ್ಯಾಂಪಸ್ ನಿರ್ಗಮನ ದ್ವಾರ',
    },
    icon: 'exit',
    aliases: ['exit', 'way out', 'out', 'gate', 'main exit', 'ನಿರ್ಗಮನ', 'ಹೊರಗೆ'],
    box: { x: 490, y: 490, width: 115, height: 85 },
    door: { x: 548, y: 490, side: 'top' },
    colors: {
      fill: '#E2E8F0',
      hoverFill: '#CBD5E1',
      stroke: '#475569',
      badgeBg: 'bg-slate-200',
      badgeText: 'text-slate-800',
      iconBg: '#475569',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'room-101',
    name: { en: 'Room 101', kn: 'ಕೊಠಡಿ 101 (Room 101)' },
    shortLabel: { en: 'Room 101', kn: 'ಕೊಠಡಿ 101' },
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: '1st Year CSE Lecture Hall',
      kn: 'ಪ್ರಥಮ ವರ್ಷದ ಸಿಎಸ್‌ಇ ತರಗತಿ ಕೊಠಡಿ',
    },
    icon: 'classroom',
    aliases: ['room 101', '101', 'class 101', 'classroom 101', 'ಕೊಠಡಿ 101'],
    box: { x: 195, y: 470, width: 130, height: 95 },
    door: { x: 260, y: 470, side: 'top' },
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
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: '2nd Year CSE Smart Classroom',
      kn: 'ದ್ವಿತೀಯ ವರ್ಷದ ಸ್ಮಾರ್ಟ್ ತರಗತಿ ಕೊಠಡಿ',
    },
    icon: 'classroom',
    aliases: ['room 102', '102', 'class 102', 'classroom 102', 'ಕೊಠಡಿ 102'],
    box: { x: 20, y: 255, width: 125, height: 95 },
    door: { x: 145, y: 302, side: 'right' },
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
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: '3rd Year Seminar & Lecture Hall',
      kn: 'ತೃತೀಯ ವರ್ಷದ ಸೆಮಿನಾರ್ ಕೊಠಡಿ',
    },
    icon: 'classroom',
    aliases: ['room 103', '103', 'class 103', 'classroom 103', 'ಕೊಠಡಿ 103'],
    box: { x: 20, y: 135, width: 125, height: 95 },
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
    id: 'auditorium',
    name: { en: 'Auditorium', kn: 'ಸಭಾಂಗಣ (Auditorium)' },
    shortLabel: { en: 'Auditorium', kn: 'ಸಭಾಂಗಣ' },
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'Main Seminar & Event Auditorium',
      kn: 'ಮುಖ್ಯ ಸೆಮಿನಾರ್ ಮತ್ತು ಕಾರ್ಯಕ್ರಮ ಸಭಾಂಗಣ',
    },
    icon: 'auditorium',
    aliases: ['auditorium', 'audi', 'seminar hall', 'hall', 'stage', 'ಸಭಾಂಗಣ', 'ಆಡಿಟೋರಿಯಂ'],
    box: { x: 20, y: 375, width: 125, height: 115 },
    door: { x: 145, y: 425, side: 'right' },
    colors: {
      fill: '#FAE8FF',
      hoverFill: '#F5D0FE',
      stroke: '#C026D3',
      badgeBg: 'bg-fuchsia-100',
      badgeText: 'text-fuchsia-800',
      iconBg: '#C026D3',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'lab-1',
    name: { en: 'Lab 1', kn: 'ಲ್ಯಾಬ್ 1 (Lab 1)' },
    shortLabel: { en: 'Lab 1', kn: 'ಲ್ಯಾಬ್ 1' },
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'Programming & Data Structures Lab',
      kn: 'ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಮತ್ತು ಡೇಟಾ ಸ್ಟ್ರಕ್ಚರ್ಸ್ ಲ್ಯಾಬ್',
    },
    icon: 'lab',
    aliases: ['lab 1', 'lab one', 'first lab', 'programming lab', 'ಲ್ಯಾಬ್ 1'],
    box: { x: 180, y: 20, width: 140, height: 95 },
    door: { x: 250, y: 115, side: 'bottom' },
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
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'AI, Networks & Systems Lab',
      kn: 'ಎಐ, ನೆಟ್‌ವರ್ಕ್ಸ್ ಮತ್ತು ಸಿಸ್ಟಮ್ಸ್ ಲ್ಯಾಬ್',
    },
    icon: 'lab',
    aliases: ['lab 2', 'lab two', 'second lab', 'ai lab', 'ಲ್ಯಾಬ್ 2'],
    box: { x: 340, y: 20, width: 140, height: 95 },
    door: { x: 410, y: 115, side: 'bottom' },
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
    id: 'room-301',
    name: { en: 'Classroom 301', kn: 'ತರಗತಿ 301 (Room 301)' },
    shortLabel: { en: 'Room 301', kn: 'ಕೊಠಡಿ 301' },
    floorLabel: { en: '3rd Floor Wing', kn: '3ನೇ ಮಹಡಿ ವಿಭಾಗ' },
    description: {
      en: 'Classroom 301 • Upper Lecture Wing',
      kn: 'ತರಗತಿ ಕೊಠಡಿ 301 • ಮೇಲಿನ ವಿಭಾಗ',
    },
    icon: 'classroom',
    aliases: ['classroom 301', 'room 301', '301', 'class 301', 'ತರಗತಿ 301', 'ಕೊಠಡಿ 301'],
    box: { x: 500, y: 20, width: 125, height: 95 },
    door: { x: 562, y: 115, side: 'bottom' },
    colors: {
      fill: '#FEF9C3',
      hoverFill: '#FEF08A',
      stroke: '#CA8A04',
      badgeBg: 'bg-yellow-100',
      badgeText: 'text-yellow-800',
      iconBg: '#CA8A04',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'room-302',
    name: { en: 'Classroom 302', kn: 'ತರಗತಿ 302 (Room 302)' },
    shortLabel: { en: 'Room 302', kn: 'ಕೊಠಡಿ 302' },
    floorLabel: { en: '3rd Floor Wing', kn: '3ನೇ ಮಹಡಿ ವಿಭಾಗ' },
    description: {
      en: 'Classroom 302 • Upper Lecture Wing',
      kn: 'ತರಗತಿ ಕೊಠಡಿ 302 • ಮೇಲಿನ ವಿಭಾಗ',
    },
    icon: 'classroom',
    aliases: ['classroom 302', 'room 302', '302', 'class 302', 'ತರಗತಿ 302', 'ಕೊಠಡಿ 302'],
    box: { x: 645, y: 20, width: 125, height: 95 },
    door: { x: 707, y: 115, side: 'bottom' },
    colors: {
      fill: '#ECFCCB',
      hoverFill: '#D9F99D',
      stroke: '#65A30D',
      badgeBg: 'bg-lime-100',
      badgeText: 'text-lime-800',
      iconBg: '#65A30D',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'library',
    name: { en: 'Library (2nd Fl)', kn: 'ಗ್ರಂಥಾಲಯ (2ನೇ ಮಹಡಿ)' },
    shortLabel: { en: 'Library', kn: 'ಗ್ರಂಥಾಲಯ' },
    floorLabel: { en: '2nd floor', kn: '2ನೇ ಮಹಡಿ' },
    description: {
      en: 'Central Reference Library & Reading Zone (2nd Floor)',
      kn: 'ಕೇಂದ್ರ ಗ್ರಂಥಾಲಯ ಮತ್ತು ಅಧ್ಯಯನ ವಲಯ (2ನೇ ಮಹಡಿ)',
    },
    icon: 'library',
    aliases: ['library', 'books', 'reading room', 'study', 'ಗ್ರಂಥಾಲಯ', 'ಲೈಬ್ರರಿ'],
    box: { x: 790, y: 20, width: 150, height: 100 },
    door: { x: 865, y: 120, side: 'bottom' },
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
    id: 'principal-office',
    name: { en: 'Principal Office', kn: 'ಪ್ರಾಂಶುಪಾಲರ ಕಚೇರಿ (Principal)' },
    shortLabel: { en: 'Principal Office', kn: 'ಪ್ರಾಂಶುಪಾಲರ ಕಚೇರಿ' },
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'Principal Chamber & Admin Desk',
      kn: 'ಪ್ರಾಂಶುಪಾಲರ ಕಚೇರಿ ಮತ್ತು ಆಡಳಿತ ವಿಭಾಗ',
    },
    icon: 'principal',
    aliases: ['principal office', 'principal', 'admin', 'office', 'ಪ್ರಾಂಶುಪಾಲರು', 'ಪ್ರಾಂಶುಪಾಲರ ಕಚೇರಿ'],
    box: { x: 805, y: 200, width: 135, height: 90 },
    door: { x: 805, y: 245, side: 'left' },
    colors: {
      fill: '#E0F2FE',
      hoverFill: '#BAE6FD',
      stroke: '#0284C7',
      badgeBg: 'bg-sky-100',
      badgeText: 'text-sky-800',
      iconBg: '#0284C7',
      iconColor: '#FFFFFF',
    },
  },
  {
    id: 'staff-room',
    name: { en: 'Staff Room', kn: 'ಸಿಬ್ಬಂದಿ ಕೊಠಡಿ (Staff Room)' },
    shortLabel: { en: 'Staff Room', kn: 'ಸಿಬ್ಬಂದಿ ಕೊಠಡಿ' },
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'CSE Faculty Cabins & HOD Office',
      kn: 'ಸಿಎಸ್‌ಇ ಬೋಧಕ ಸಿಬ್ಬಂದಿ ಕೊಠಡಿ',
    },
    icon: 'staff',
    aliases: ['staff room', 'staff', 'faculty', 'hod', 'teachers', 'ಸಿಬ್ಬಂದಿ'],
    box: { x: 805, y: 308, width: 135, height: 86 },
    door: { x: 805, y: 351, side: 'left' },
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
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'Restrooms & Drinking Water Station',
      kn: 'ಶೌಚಾಲಯ ಮತ್ತು ಕುಡಿಯುವ ನೀರಿನ ವ್ಯವಸ್ಥೆ',
    },
    icon: 'washroom',
    aliases: ['washroom', 'restroom', 'toilet', 'bathroom', 'wc', 'water', 'ಶೌಚಾಲಯ'],
    box: { x: 805, y: 410, width: 135, height: 85 },
    door: { x: 805, y: 425, side: 'left' },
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
    floorLabel: { en: 'Ground Floor', kn: 'ನೆಲ ಮಹಡಿ' },
    description: {
      en: 'Coffee, Snacks & Student Food Court',
      kn: 'ಕಾಫಿ, ತಿಂಡಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಆಹಾರ ವಿಭಾಗ',
    },
    icon: 'canteen',
    aliases: ['canteen', 'cafeteria', 'food', 'snacks', 'coffee', 'tea', 'ಕ್ಯಾಂಟೀನ್'],
    box: { x: 630, y: 470, width: 140, height: 95 },
    door: { x: 700, y: 470, side: 'top' },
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
  // 15 Room Nodes
  entrance: { id: 'entrance', x: 410, y: 532, type: 'room' },
  exit: { id: 'exit', x: 548, y: 532, type: 'room' },
  'room-101': { id: 'room-101', x: 260, y: 517, type: 'room' },
  canteen: { id: 'canteen', x: 700, y: 517, type: 'room' },
  auditorium: { id: 'auditorium', x: 82, y: 425, type: 'room' },
  'room-102': { id: 'room-102', x: 82, y: 302, type: 'room' },
  'room-103': { id: 'room-103', x: 82, y: 185, type: 'room' },
  'lab-1': { id: 'lab-1', x: 250, y: 68, type: 'room' },
  'lab-2': { id: 'lab-2', x: 410, y: 68, type: 'room' },
  'room-301': { id: 'room-301', x: 562, y: 68, type: 'room' },
  'room-302': { id: 'room-302', x: 707, y: 68, type: 'room' },
  library: { id: 'library', x: 865, y: 70, type: 'room' },
  'principal-office': { id: 'principal-office', x: 872, y: 245, type: 'room' },
  'staff-room': { id: 'staff-room', x: 872, y: 351, type: 'room' },
  washroom: { id: 'washroom', x: 872, y: 425, type: 'room' },

  // 17 Corridor Junction Nodes
  'j-sw': { id: 'j-sw', x: 185, y: 425, type: 'junction' },
  'j-sw-101': { id: 'j-sw-101', x: 260, y: 425, type: 'junction' },
  'j-south-center': { id: 'j-south-center', x: 410, y: 425, type: 'junction' },
  'j-s-exit': { id: 'j-s-exit', x: 548, y: 425, type: 'junction' },
  'j-se-canteen': { id: 'j-se-canteen', x: 700, y: 425, type: 'junction' },
  'j-se': { id: 'j-se', x: 765, y: 425, type: 'junction' },

  'j-w-102': { id: 'j-w-102', x: 185, y: 302, type: 'junction' },
  'j-w-103': { id: 'j-w-103', x: 185, y: 185, type: 'junction' },

  'j-nw': { id: 'j-nw', x: 185, y: 160, type: 'junction' },
  'j-nw-lab1': { id: 'j-nw-lab1', x: 250, y: 160, type: 'junction' },
  'j-north-center': { id: 'j-north-center', x: 410, y: 160, type: 'junction' },
  'j-n-301': { id: 'j-n-301', x: 562, y: 160, type: 'junction' },
  'j-n-302': { id: 'j-n-302', x: 707, y: 160, type: 'junction' },
  'j-ne': { id: 'j-ne', x: 765, y: 160, type: 'junction' },
  'j-ne-lib': { id: 'j-ne-lib', x: 865, y: 160, type: 'junction' },

  'j-e-principal': { id: 'j-e-principal', x: 765, y: 245, type: 'junction' },
  'j-e-staff': { id: 'j-e-staff', x: 765, y: 351, type: 'junction' },
};

export const GRAPH_EDGES: GraphEdge[] = [
  // Room <-> Corridor links
  { from: 'entrance', to: 'j-south-center', distance: 8, corridor: 'centralWalkway' },
  { from: 'exit', to: 'j-s-exit', distance: 8, corridor: 'mainSouth' },
  { from: 'room-101', to: 'j-sw-101', distance: 6, corridor: 'mainSouth' },
  { from: 'canteen', to: 'j-se-canteen', distance: 6, corridor: 'mainSouth' },
  { from: 'auditorium', to: 'j-sw', distance: 7, corridor: 'westWing' },
  { from: 'room-102', to: 'j-w-102', distance: 6, corridor: 'westWing' },
  { from: 'room-103', to: 'j-w-103', distance: 6, corridor: 'westWing' },
  { from: 'lab-1', to: 'j-nw-lab1', distance: 6, corridor: 'northWing' },
  { from: 'lab-2', to: 'j-north-center', distance: 6, corridor: 'northWing' },
  { from: 'room-301', to: 'j-n-301', distance: 6, corridor: 'northWing' },
  { from: 'room-302', to: 'j-n-302', distance: 6, corridor: 'northWing' },
  { from: 'library', to: 'j-ne-lib', distance: 8, corridor: 'northWing' },
  { from: 'principal-office', to: 'j-e-principal', distance: 7, corridor: 'eastWing' },
  { from: 'staff-room', to: 'j-e-staff', distance: 6, corridor: 'eastWing' },
  { from: 'washroom', to: 'j-se', distance: 6, corridor: 'eastWing' },

  // South Corridor
  { from: 'j-sw', to: 'j-sw-101', distance: 5, corridor: 'mainSouth' },
  { from: 'j-sw-101', to: 'j-south-center', distance: 10, corridor: 'mainSouth' },
  { from: 'j-south-center', to: 'j-s-exit', distance: 9, corridor: 'mainSouth' },
  { from: 'j-s-exit', to: 'j-se-canteen', distance: 10, corridor: 'mainSouth' },
  { from: 'j-se-canteen', to: 'j-se', distance: 5, corridor: 'mainSouth' },

  // North Corridor
  { from: 'j-nw', to: 'j-nw-lab1', distance: 5, corridor: 'northWing' },
  { from: 'j-nw-lab1', to: 'j-north-center', distance: 11, corridor: 'northWing' },
  { from: 'j-north-center', to: 'j-n-301', distance: 10, corridor: 'northWing' },
  { from: 'j-n-301', to: 'j-n-302', distance: 10, corridor: 'northWing' },
  { from: 'j-n-302', to: 'j-ne', distance: 4, corridor: 'northWing' },
  { from: 'j-ne', to: 'j-ne-lib', distance: 7, corridor: 'northWing' },

  // West Corridor
  { from: 'j-nw', to: 'j-w-103', distance: 2, corridor: 'westWing' },
  { from: 'j-w-103', to: 'j-w-102', distance: 8, corridor: 'westWing' },
  { from: 'j-w-102', to: 'j-sw', distance: 8, corridor: 'westWing' },

  // Central Atrium Walkway
  { from: 'j-north-center', to: 'j-south-center', distance: 18, corridor: 'centralWalkway' },

  // East Corridor
  { from: 'j-ne', to: 'j-e-principal', distance: 6, corridor: 'eastWing' },
  { from: 'j-e-principal', to: 'j-e-staff', distance: 7, corridor: 'eastWing' },
  { from: 'j-e-staff', to: 'j-se', distance: 5, corridor: 'eastWing' },
];

/**
 * Matches a search query or natural language / voice question
 * (e.g. "Where is library?", "Take me to Lab 1", "Room 301", "ಗ್ರಂಥಾಲಯ ಎಲ್ಲಿ?")
 * to one of the mapped campus rooms.
 */
export function matchRoomFromQuery(rawQuery: string): RoomInfo | null {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(
      /^(where is|where's|take me to|navigate to|go to|find|how to reach|how do i get to|directions to|show me|route to|please find|navi)\s+/gi,
      ''
    )
    .replace(/^(the|a|an)\s+/i, '')
    .replace(/[^a-z0-9\u0C80-\u0CFF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  const normalized = cleaned
    .replace(/\bone\b/g, '1')
    .replace(/\btwo\b/g, '2')
    .replace(/\bto\b/g, '2')
    .replace(/\bthree\b/g, '3')
    .replace(/\bthree zero one\b/g, '301')
    .replace(/\bthree zero two\b/g, '302')
    .replace(/\bhundred and /g, '')
    .replace(/\s+/g, ' ');

  // 1. Exact name or alias match
  for (const room of ROOMS) {
    if (
      room.name.en.toLowerCase() === normalized ||
      room.shortLabel.en.toLowerCase() === normalized ||
      room.aliases.some((alias) => alias.toLowerCase() === normalized)
    ) {
      return room;
    }
  }

  // 2. Substring containment match (prefer longer/specific alias)
  const scoredMatches: { room: RoomInfo; score: number }[] = [];
  for (const room of ROOMS) {
    for (const alias of [room.shortLabel.en, room.name.en, ...room.aliases]) {
      const a = alias.toLowerCase();
      if (normalized.includes(a)) {
        scoredMatches.push({ room, score: a.length * 3 });
      } else if (a.includes(normalized) && normalized.length >= 3) {
        scoredMatches.push({ room, score: normalized.length });
      }
    }
  }

  if (scoredMatches.length === 0) return null;
  scoredMatches.sort((a, b) => b.score - a.score);
  return scoredMatches[0].room;
}
