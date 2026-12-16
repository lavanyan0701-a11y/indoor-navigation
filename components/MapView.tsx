'use client';

import React, { useState } from 'react';
import {
  Bath,
  BookOpen,
  Briefcase,
  Coffee,
  Compass,
  DoorOpen,
  FlaskConical,
  GraduationCap,
  Landmark,
  LogOut,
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
  livePosition: { x: number; y: number } | null;
  isNavigating: boolean;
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
    width: 17,
    height: 17,
    color,
    strokeWidth: 2.2,
  };

  switch (type) {
    case 'entrance':
      return <DoorOpen {...props} />;
    case 'exit':
      return <LogOut {...props} />;
    case 'classroom':
      return <GraduationCap {...props} />;
    case 'lab':
      return <FlaskConical {...props} />;
    case 'library':
      return <BookOpen {...props} />;
    case 'staff':
      return <Users {...props} />;
    case 'principal':
      return <Briefcase {...props} />;
    case 'auditorium':
      return <Landmark {...props} />;
    case 'washroom':
      return <Bath {...props} />;
    case 'canteen':
      return <Coffee {...props} />;
  }
}

function getDoorRect(room: RoomInfo) {
  const { x, y, side } = room.door;
  if (side === 'top' || side === 'bottom') {
    return { x: x - 13, y: y - 4, width: 26, height: 8 };
  }
  return { x: x - 4, y: y - 13, width: 8, height: 26 };
}

export default function MapView({
  startLocation,
  destination,
  path,
  language,
  livePosition,
  isNavigating,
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
  const blueDotPos = livePosition ?? (startNode ? { x: startNode.x, y: startNode.y } : null);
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
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {t.appSubtitle}
              </h2>
              {isNavigating && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white animate-pulse">
                  ● {t.navRunningLabel}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Tap any room on the floor plan to navigate'
                : 'ಮಾರ್ಗವನ್ನು ನೋಡಲು ನಕ್ಷೆಯ ಮೇಲಿನ ಯಾವುದೇ ಕೊಠಡಿಯನ್ನು ಒತ್ತಿ'}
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
          viewBox="0 0 960 600"
          className="h-auto w-full select-none"
          role="img"
          aria-label="CSE Block Interactive 2D Indoor Map"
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

          <rect x="0" y="0" width="960" height="600" fill="url(#floorGrid)" />

          {/* Building Outer Slab */}
          <rect
            x="10"
            y="10"
            width="940"
            height="580"
            rx="22"
            fill="#ffffff"
            fillOpacity="0.85"
            stroke="#cbd5e1"
            strokeWidth="2.5"
          />

          {/* Corridors */}
          <g>
            {/* North Corridor */}
            <rect
              x="160"
              y="135"
              width="735"
              height="50"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* South Main Corridor */}
            <rect
              x="160"
              y="400"
              width="630"
              height="50"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* West Corridor */}
            <rect
              x="160"
              y="135"
              width="50"
              height="315"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* East Corridor */}
            <rect
              x="740"
              y="135"
              width="50"
              height="315"
              rx="10"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* Central Atrium Walkway */}
            <rect
              x="385"
              y="135"
              width="50"
              height="315"
              rx="8"
              fill="#eff6ff"
              stroke="#bfdbfe"
              strokeWidth="1.5"
            />
            {/* Entrance & Exit Foyer Stems */}
            <rect x="385" y="445" width="50" height="50" fill="#eff6ff" />
            <rect x="523" y="445" width="50" height="50" fill="#eff6ff" />

            {/* Corridor Centerline Guidelines */}
            <line x1="185" y1="160" x2="865" y2="160" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="185" y1="425" x2="765" y2="425" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="185" y1="160" x2="185" y2="425" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="410" y1="160" x2="410" y2="490" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />
            <line x1="765" y1="160" x2="765" y2="425" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="5 5" />

            <text x="580" y="164" textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase">
              {t.corridorLabels.northWing}
            </text>
            <text x="580" y="429" textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase">
              {t.corridorLabels.mainSouth}
            </text>
          </g>

          {/* Two Inner Open Courtyards */}
          <g>
            <rect
              x="224"
              y="204"
              width="144"
              height="176"
              rx="16"
              fill="#f0fdf4"
              stroke="#bbf7d0"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <circle cx="265" cy="255" r="15" fill="#dcfce7" />
            <circle cx="265" cy="255" r="8" fill="#86efac" />
            <circle cx="330" cy="330" r="14" fill="#dcfce7" />
            <circle cx="330" cy="330" r="8" fill="#86efac" />
            <text x="296" y="295" textAnchor="middle" className="fill-emerald-700/70 text-[10.5px] font-semibold">
              {t.courtyardLabel}
            </text>

            <rect
              x="454"
              y="204"
              width="268"
              height="176"
              rx="16"
              fill="#f0fdf4"
              stroke="#bbf7d0"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <circle cx="515" cy="325" r="16" fill="#dcfce7" />
            <circle cx="515" cy="325" r="9" fill="#86efac" />
            <circle cx="655" cy="255" r="17" fill="#dcfce7" />
            <circle cx="655" cy="255" r="9" fill="#86efac" />
            <text x="588" y="295" textAnchor="middle" className="fill-emerald-700/70 text-[11px] font-semibold">
              {t.courtyardLabel}
            </text>
          </g>

          {/* North Compass Rose */}
          <g transform="translate(895, 535)">
            <circle cx="0" cy="0" r="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <polygon points="0,-12 4,2 0,-1 -4,2" fill="#2563eb" />
            <polygon points="0,12 4,-2 0,1 -4,-2" fill="#94a3b8" />
            <text x="0" y="-13" textAnchor="middle" className="fill-blue-700 text-[8px] font-extrabold">
              {t.northLabel}
            </text>
          </g>

          {/* All 15 Rooms */}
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
                className="cursor-pointer"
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
                    opacity="0.9"
                  />
                )}

                <rect
                  x={room.box.x}
                  y={room.box.y}
                  width={room.box.width}
                  height={room.box.height}
                  rx="13"
                  fill={isHovered || isDest || isStart ? room.colors.hoverFill : room.colors.fill}
                  stroke={room.colors.stroke}
                  strokeWidth={isHovered || isDest || isStart ? 2.6 : 1.8}
                  filter="url(#cardShadow)"
                />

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

                <circle cx={cx} cy={cy - 12} r="15" fill={room.colors.iconBg} />
                <RoomSvgIcon
                  type={room.icon}
                  x={cx - 8.5}
                  y={cy - 20.5}
                  color={room.colors.iconColor}
                />

                <text
                  x={cx}
                  y={cy + 18}
                  textAnchor="middle"
                  className="fill-slate-900 text-[11.5px] font-bold pointer-events-none"
                >
                  {label}
                </text>

                {room.id === 'library' && (
                  <text
                    x={cx}
                    y={cy + 32}
                    textAnchor="middle"
                    className="fill-emerald-800 text-[9.5px] font-extrabold pointer-events-none"
                  >
                    {room.floorLabel[language]}
                  </text>
                )}
              </g>
            );
          })}

          {/* Dijkstra Shortest Path + Animated Dotted Line + Arrows */}
          {path.length >= 2 && (
            <g className="pointer-events-none">
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#93c5fd"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.55"
              />
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.3"
              />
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

          {/* Destination Pin */}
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
                <text x="0" y="2" textAnchor="middle" className="fill-white text-[10px] font-bold">
                  {t.destinationBadge}
                </text>
              </g>
            </g>
          )}

          {/* Live Moving "You are here" Blue Dot */}
          {blueDotPos && (
            <g transform={`translate(${blueDotPos.x}, ${blueDotPos.y})`} className="pointer-events-none">
              <circle
                cx="0"
                cy="0"
                r="15"
                fill="#3b82f6"
                opacity="0.45"
                className="animate-pulse-ring"
              />
              <circle
                cx="0"
                cy="0"
                r="9.5"
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="3"
              />
              <g transform={`translate(0, ${blueDotPos.y > 500 ? -24 : 24})`}>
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
                <text x="0" y="3" textAnchor="middle" className="fill-white text-[10px] font-bold">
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
