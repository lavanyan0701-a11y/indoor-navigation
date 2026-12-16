'use client';

import React, { useState } from 'react';
import {
  Bath,
  BookOpen,
  Coffee,
  Compass,
  DoorOpen,
  FlaskConical,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import {
  GRAPH_NODES,
  NodeId,
  ROOMS,
  RoomIconType,
  RoomId,
  RoomInfo,
} from '@/data/floorGraph';
import { Language, translations } from '@/data/translations';

interface MapViewProps {
  startLocation: RoomId | null;
  destination: RoomId | null;
  path: NodeId[];
  language: Language;
  onSelectRoom: (roomId: RoomId) => void;
}

function RoomSvgIcon({
  type,
  x,
  y,
  color,
}: {
  type: RoomIconType;
  x: number;
  y: number;
  color: string;
}) {
  const props = {
    x,
    y,
    width: 18,
    height: 18,
    color,
    strokeWidth: 2.2,
  };

  switch (type) {
    case 'entrance':
      return <DoorOpen {...props} />;
    case 'classroom':
      return <GraduationCap {...props} />;
    case 'lab':
      return <FlaskConical {...props} />;
    case 'library':
      return <BookOpen {...props} />;
    case 'staff':
      return <Users {...props} />;
    case 'washroom':
      return <Bath {...props} />;
    case 'canteen':
      return <Coffee {...props} />;
  }
}

function getDoorRect(room: RoomInfo) {
  const { x, y, side } = room.door;
  if (side === 'top' || side === 'bottom') {
    return { x: x - 14, y: y - 4, width: 28, height: 8 };
  }
  return { x: x - 4, y: y - 14, width: 8, height: 28 };
}

export default function MapView({
  startLocation,
  destination,
  path,
  language,
  onSelectRoom,
}: MapViewProps) {
  const [hoveredRoom, setHoveredRoom] = useState<RoomId | null>(null);
  const t = translations[language];

  const pathPoints = path
    .map((nodeId) => {
      const n = GRAPH_NODES[nodeId];
      return n ? `${n.x},${n.y}` : null;
    })
    .filter(Boolean)
    .join(' ');

  // Compute directional arrows along each segment >= 26px long
  const segmentArrows: {
    key: string;
    x: number;
    y: number;
    angle: number;
  }[] = [];

  for (let i = 0; i < path.length - 1; i++) {
    const a = GRAPH_NODES[path[i]];
    const b = GRAPH_NODES[path[i + 1]];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 28) continue;

    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    // Place 1 arrow for shorter segments, 2 arrows for long corridors
    const fractions = len > 130 ? [0.35, 0.7] : [0.5];
    fractions.forEach((frac, idx) => {
      segmentArrows.push({
        key: `${path[i]}-${path[i + 1]}-${idx}`,
        x: a.x + dx * frac,
        y: a.y + dy * frac,
        angle,
      });
    });
  }

  const startNode = startLocation ? GRAPH_NODES[startLocation] : null;
  const destNode = destination ? GRAPH_NODES[destination] : null;

  return (
    <div className="rounded-3xl border border-blue-100 bg-white p-3 sm:p-5 shadow-lg shadow-blue-900/5">
      {/* Map Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              {t.appSubtitle}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Tap any room on the floor plan to set destination'
                : 'ಗಮ್ಯಸ್ಥಾನವನ್ನು ಆರಿಸಲು ನಕ್ಷೆಯ ಮೇಲಿನ ಯಾವುದೇ ಕೊಠಡಿಯನ್ನು ಒತ್ತಿ'}
            </p>
          </div>
        </div>

        {/* Legend Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-blue-700 border border-blue-200">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-blue-300" />
            {t.legendStart}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-rose-700 border border-rose-200">
            <MapPin className="h-3 w-3 text-rose-600" />
            {t.legendDest}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700 border border-indigo-200">
            <span className="w-4 border-t-2 border-dashed border-blue-600" />
            {t.legendPath}
          </span>
        </div>
      </div>

      {/* Responsive 2D Architectural SVG Map */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
        <svg
          viewBox="0 0 900 555"
          className="h-auto w-full select-none"
          role="img"
          aria-label="CSE Block Ground Floor 2D Indoor Map"
        >
          <defs>
            <pattern
              id="floorGrid"
              width="25"
              height="25"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 25 0 L 0 0 0 25"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="0.6"
              />
            </pattern>
            <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#1e3a8a" floodOpacity="0.1" />
            </filter>
          </defs>

          {/* Subtle Blueprint Background */}
          <rect x="0" y="0" width="900" height="555" fill="url(#floorGrid)" />

          {/* Building Outer Slab */}
          <rect
            x="14"
            y="10"
            width="872"
            height="532"
            rx="22"
            fill="#ffffff"
            fillOpacity="0.82"
            stroke="#cbd5e1"
            strokeWidth="2.5"
          />

          {/* Corridors (Walkable Zones) */}
          <g>
            {/* North Corridor */}
            <rect
              x="155"
              y="125"
              width="590"
              height="50"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* South Main Corridor */}
            <rect
              x="155"
              y="345"
              width="590"
              height="50"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* West Corridor */}
            <rect
              x="155"
              y="125"
              width="50"
              height="270"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* East Corridor */}
            <rect
              x="695"
              y="125"
              width="50"
              height="270"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* Central Atrium Walkway */}
            <rect
              x="425"
              y="125"
              width="50"
              height="270"
              rx="8"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* Entrance Foyer Stem */}
            <rect
              x="425"
              y="390"
              width="50"
              height="60"
              fill="#eff6ff"
            />

            {/* Corridor Centerline Guidelines */}
            <line x1="180" y1="150" x2="720" y2="150" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="180" y1="370" x2="720" y2="370" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="180" y1="150" x2="180" y2="370" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="450" y1="150" x2="450" y2="445" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="720" y1="150" x2="720" y2="370" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />

            {/* Corridor Labels */}
            <text x="585" y="154" textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase">
              {t.corridorLabels.northWing}
            </text>
            <text x="360" y="374" textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase">
              {t.corridorLabels.mainSouth}
            </text>
          </g>

          {/* Two Inner Open Courtyards (Decorative Non-Room Zones) */}
          <g>
            <rect
              x="222"
              y="192"
              width="186"
              height="136"
              rx="16"
              fill="#f0fdf4"
              stroke="#bbf7d0"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <circle cx="270" cy="242" r="16" fill="#dcfce7" />
            <circle cx="270" cy="242" r="9" fill="#86efac" />
            <circle cx="360" cy="278" r="14" fill="#dcfce7" />
            <circle cx="360" cy="278" r="8" fill="#86efac" />
            <text x="315" y="264" textAnchor="middle" className="fill-emerald-700/70 text-[11px] font-semibold">
              {t.courtyardLabel}
            </text>

            <rect
              x="492"
              y="192"
              width="186"
              height="136"
              rx="16"
              fill="#f0fdf4"
              stroke="#bbf7d0"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <circle cx="540" cy="278" r="14" fill="#dcfce7" />
            <circle cx="540" cy="278" r="8" fill="#86efac" />
            <circle cx="630" cy="242" r="16" fill="#dcfce7" />
            <circle cx="630" cy="242" r="9" fill="#86efac" />
            <text x="585" y="264" textAnchor="middle" className="fill-emerald-700/70 text-[11px] font-semibold">
              {t.courtyardLabel}
            </text>
          </g>

          {/* North Compass Rose */}
          <g transform="translate(845, 488)">
            <circle cx="0" cy="0" r="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <polygon points="0,-12 4,2 0,-1 -4,2" fill="#2563eb" />
            <polygon points="0,12 4,-2 0,1 -4,-2" fill="#94a3b8" />
            <text x="0" y="-13" textAnchor="middle" className="fill-blue-700 text-[8px] font-extrabold">
              {t.northLabel}
            </text>
          </g>

          {/* 10 Rooms */}
          {ROOMS.map((room) => {
            const isStart = startLocation === room.id;
            const isDest = destination === room.id;
            const isHovered = hoveredRoom === room.id;
            const door = getDoorRect(room);
            const cx = room.box.x + room.box.width / 2;
            const cy = room.box.y + room.box.height / 2;
            const label = room.shortLabel[language];

            return (
              <g
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                onMouseEnter={() => setHoveredRoom(room.id)}
                onMouseLeave={() => setHoveredRoom(null)}
                className="cursor-pointer transition-opacity"
                role="button"
                tabIndex={0}
                aria-label={room.name[language]}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRoom(room.id);
                  }
                }}
              >
                {/* Selection Outer Glow */}
                {(isStart || isDest) && (
                  <rect
                    x={room.box.x - 4}
                    y={room.box.y - 4}
                    width={room.box.width + 8}
                    height={room.box.height + 8}
                    rx="17"
                    fill="none"
                    stroke={isDest ? '#e11d48' : '#2563eb'}
                    strokeWidth="3"
                    strokeDasharray={isDest ? 'none' : '6 3'}
                    opacity="0.85"
                  />
                )}

                {/* Room Box */}
                <rect
                  x={room.box.x}
                  y={room.box.y}
                  width={room.box.width}
                  height={room.box.height}
                  rx="14"
                  fill={isHovered || isDest || isStart ? room.colors.hoverFill : room.colors.fill}
                  stroke={room.colors.stroke}
                  strokeWidth={isHovered || isDest || isStart ? 2.6 : 1.8}
                  filter="url(#cardShadow)"
                />

                {/* Doorway Connector */}
                <rect
                  x={door.x}
                  y={door.y}
                  width={door.width}
                  height={door.height}
                  rx="3"
                  fill="#ffffff"
                  stroke={room.colors.stroke}
                  strokeWidth="1.5"
                />

                {/* Icon Badge */}
                <circle
                  cx={cx}
                  cy={cy - 12}
                  r="16"
                  fill={room.colors.iconBg}
                />
                <RoomSvgIcon
                  type={room.icon}
                  x={cx - 9}
                  y={cy - 21}
                  color={room.colors.iconColor}
                />

                {/* Room Label */}
                <text
                  x={cx}
                  y={cy + 20}
                  textAnchor="middle"
                  className="fill-slate-900 text-[12.5px] font-bold pointer-events-none"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Dijkstra Shortest Path Line + Animated Dotted Overlay + Arrows */}
          {path.length >= 2 && (
            <g className="pointer-events-none">
              {/* Soft Blue Glow */}
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#93c5fd"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.55"
              />
              {/* Solid Track */}
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.3"
              />
              {/* Animated Dotted/Dashed Line */}
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#1d4ed8"
                strokeWidth="4.5"
                strokeDasharray="10 8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-dash-flow"
              />

              {/* Directional Arrows along segments */}
              {segmentArrows.map((arrow) => (
                <g
                  key={arrow.key}
                  transform={`translate(${arrow.x}, ${arrow.y}) rotate(${arrow.angle})`}
                >
                  <circle cx="0" cy="0" r="8" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.8" />
                  <path
                    d="M -2.5 -3.5 L 3 0 L -2.5 3.5"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Destination Marker Pin */}
          {destNode && destination !== startLocation && (
            <g transform={`translate(${destNode.x}, ${destNode.y})`} className="pointer-events-none">
              <circle cx="0" cy="0" r="15" fill="#ffe4e6" opacity="0.85" />
              <circle cx="0" cy="0" r="8" fill="#e11d48" stroke="#ffffff" strokeWidth="2.5" />
              <g transform="translate(0, -24)">
                <rect
                  x="-42"
                  y="-12"
                  width="84"
                  height="20"
                  rx="10"
                  fill="#e11d48"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="2"
                  textAnchor="middle"
                  className="fill-white text-[10px] font-bold"
                >
                  {t.destinationBadge}
                </text>
              </g>
            </g>
          )}

          {/* "You are here" Pulsing Blue Dot */}
          {startNode && (
            <g transform={`translate(${startNode.x}, ${startNode.y})`} className="pointer-events-none">
              <circle
                cx="0"
                cy="0"
                r="14"
                fill="#3b82f6"
                opacity="0.45"
                className="animate-pulse-ring"
              />
              <circle
                cx="0"
                cy="0"
                r="9"
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="3"
              />
              <g transform={`translate(0, ${startNode.y > 460 ? -24 : 24})`}>
                <rect
                  x="-46"
                  y="-10"
                  width="92"
                  height="20"
                  rx="10"
                  fill="#1d4ed8"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  className="fill-white text-[10px] font-bold"
                >
                  {t.youAreHere}
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
