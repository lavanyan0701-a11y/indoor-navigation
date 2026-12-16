'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bath,
  BookOpen,
  Box,
  Briefcase,
  Check,
  Coffee,
  Compass,
  Copy,
  DoorOpen,
  FlaskConical,
  GraduationCap,
  Landmark,
  LocateFixed,
  LogOut,
  MapPin,
  Share2,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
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

interface OfflineMapCache {
  rooms: RoomInfo[];
  nodes: Record<string, { x: number; y: number }>;
  lastRoute: {
    startLocation: RoomId | null;
    destination: RoomId | null;
    path: NodeId[];
  };
  updatedAt: number;
}

interface SharedFriendLocation {
  code: string;
  x: number;
  y: number;
  updatedAt: number;
}

const OFFLINE_CACHE_KEY = 'campus_map_offline_cache_v1';
const FRIEND_SHARE_PREFIX = 'campus_map_friend_';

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
  const iconProps = {
    width: 17,
    height: 17,
    color,
    strokeWidth: 2.2,
  };

  const renderIcon = () => {
    switch (type) {
      case 'entrance':
        return <DoorOpen {...iconProps} />;
      case 'exit':
        return <LogOut {...iconProps} />;
      case 'classroom':
        return <GraduationCap {...iconProps} />;
      case 'lab':
        return <FlaskConical {...iconProps} />;
      case 'library':
        return <BookOpen {...iconProps} />;
      case 'staff':
        return <Users {...iconProps} />;
      case 'principal':
        return <Briefcase {...iconProps} />;
      case 'auditorium':
        return <Landmark {...iconProps} />;
      case 'washroom':
        return <Bath {...iconProps} />;
      case 'canteen':
        return <Coffee {...iconProps} />;
    }
  };

  return <g transform={`translate(${x}, ${y})`}>{renderIcon()}</g>;
}

function getDoorRect(room: RoomInfo) {
  const { x, y, side } = room.door;
  if (side === 'top' || side === 'bottom') {
    return { x: x - 13, y: y - 4, width: 26, height: 8 };
  }
  return { x: x - 4, y: y - 13, width: 8, height: 26 };
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function getDeterministicFriendPoint(code: string): { x: number; y: number } {
  const corridorAnchors = [
    { x: 260, y: 160 },
    { x: 410, y: 240 },
    { x: 580, y: 160 },
    { x: 765, y: 270 },
    { x: 540, y: 425 },
    { x: 310, y: 425 },
  ];
  const numeric = parseInt(code, 10) || 1234;
  return corridorAnchors[numeric % corridorAnchors.length];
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

  // 1. 3D View Toggle
  const [is3D, setIs3D] = useState(false);

  // 2. Live GPS + Follow Me
  const [followMe, setFollowMe] = useState(false);
  const [gpsSvgPos, setGpsSvgPos] = useState<{ x: number; y: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'tracking' | 'error'>('idle');
  const gpsOriginRef = useRef<{ lat: number; lng: number } | null>(null);

  // 3. Offline Mode Cache
  const [isOffline, setIsOffline] = useState(false);
  const [cachedData, setCachedData] = useState<OfflineMapCache | null>(null);

  // 4. Find My Friends
  const [myShareCode, setMyShareCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [joinedFriendCode, setJoinedFriendCode] = useState<string | null>(null);
  const [friendPos, setFriendPos] = useState<{ x: number; y: number } | null>(null);

  const t = translations[language];

  // Hydrate offline cache & monitor network status
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsOffline(!navigator.onLine);

    try {
      const raw = localStorage.getItem(OFFLINE_CACHE_KEY);
      if (raw) {
        setCachedData(JSON.parse(raw) as OfflineMapCache);
      }
    } catch {
      // Ignore storage read errors
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persist map data & active route to localStorage for offline support
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const payload: OfflineMapCache = {
        rooms: ROOMS,
        nodes: GRAPH_NODES as Record<string, { x: number; y: number }>,
        lastRoute: {
          startLocation,
          destination,
          path,
        },
        updatedAt: Date.now(),
      };
      localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(payload));
      setCachedData(payload);
    } catch {
      // Ignore quota errors
    }
  }, [startLocation, destination, path]);

  const activeRooms = useMemo(() => {
    if (ROOMS && ROOMS.length > 0) return ROOMS;
    return cachedData?.rooms ?? [];
  }, [cachedData]);

  const activeNodes = useMemo(() => {
    if (GRAPH_NODES && Object.keys(GRAPH_NODES).length > 0) {
      return GRAPH_NODES as Record<string, { x: number; y: number }>;
    }
    return cachedData?.nodes ?? {};
  }, [cachedData]);

  const activePath = useMemo(() => {
    if (path && path.length > 0) return path;
    if (isOffline && cachedData?.lastRoute.path?.length) {
      return cachedData.lastRoute.path;
    }
    return path;
  }, [path, isOffline, cachedData]);

  // Live GPS watchPosition when Follow Me is active
  useEffect(() => {
    if (!followMe) {
      setGpsStatus('idle');
      gpsOriginRef.current = null;
      return;
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsStatus('error');
      return;
    }

    setGpsStatus('tracking');

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (!gpsOriginRef.current) {
          gpsOriginRef.current = { lat: latitude, lng: longitude };
        }

        const anchorNode =
          (startLocation && activeNodes[startLocation]) ||
          activeNodes['entrance'] || { x: 410, y: 425 };

        // Convert small GPS meter offsets (~111,111m per deg) into SVG floor coordinates
        const metersPerDegLat = 111111;
        const metersPerDegLng =
          111111 * Math.cos((gpsOriginRef.current.lat * Math.PI) / 180);

        const deltaXMeters = (longitude - gpsOriginRef.current.lng) * metersPerDegLng;
        const deltaYMeters = (gpsOriginRef.current.lat - latitude) * metersPerDegLat;

        const scale = 6; // 1 meter ≈ 6 SVG units
        const mappedX = clamp(anchorNode.x + deltaXMeters * scale, 175, 865);
        const mappedY = clamp(anchorNode.y + deltaYMeters * scale, 150, 480);

        setGpsSvgPos({ x: mappedX, y: mappedY });
        setGpsStatus('tracking');
      },
      () => {
        setGpsStatus('error');
      },
      {
        enableHighAccuracy: true,
        maximumAge: 2000,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [followMe, startLocation, activeNodes]);

  const startNode = startLocation ? activeNodes[startLocation] : null;
  const blueDotPos =
    (followMe && gpsSvgPos) ||
    livePosition ||
    (startNode ? { x: startNode.x, y: startNode.y } : null);
  const destNode = destination ? activeNodes[destination] : null;

  // Publish own live coordinates when sharing a 4-digit code
  useEffect(() => {
    if (!myShareCode || typeof window === 'undefined') return;
    const posToShare = blueDotPos ?? { x: 410, y: 425 };
    try {
      const record: SharedFriendLocation = {
        code: myShareCode,
        x: posToShare.x,
        y: posToShare.y,
        updatedAt: Date.now(),
      };
      localStorage.setItem(`${FRIEND_SHARE_PREFIX}${myShareCode}`, JSON.stringify(record));
    } catch {
      // Ignore storage errors
    }
  }, [myShareCode, blueDotPos]);

  // Listen for friend location updates (cross-tab + local fallback)
  useEffect(() => {
    if (!joinedFriendCode || typeof window === 'undefined') {
      setFriendPos(null);
      return;
    }

    const syncFriend = () => {
      try {
        const stored = localStorage.getItem(`${FRIEND_SHARE_PREFIX}${joinedFriendCode}`);
        if (stored) {
          const parsed = JSON.parse(stored) as SharedFriendLocation;
          setFriendPos({ x: parsed.x, y: parsed.y });
          return;
        }
      } catch {
        // Ignore parse errors
      }
      setFriendPos(getDeterministicFriendPoint(joinedFriendCode));
    };

    syncFriend();
    const interval = window.setInterval(syncFriend, 2500);
    window.addEventListener('storage', syncFriend);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('storage', syncFriend);
    };
  }, [joinedFriendCode]);

  const handleGenerateShareCode = useCallback(() => {
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setMyShareCode(code);
    setCopiedCode(false);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  }, []);

  const handleJoinFriendCode = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const cleaned = friendCodeInput.replace(/\D/g, '').slice(0, 4);
      if (cleaned.length === 4) {
        setJoinedFriendCode(cleaned);
      }
    },
    [friendCodeInput]
  );

  // Memoized path polyline & directional arrows
  const { pathPoints, segmentArrows } = useMemo(() => {
    const points = activePath
      .map((nodeId) => {
        const n = activeNodes[nodeId];
        return n ? `${n.x},${n.y}` : null;
      })
      .filter(Boolean)
      .join(' ');

    const arrows: {
      key: string;
      x: number;
      y: number;
      angle: number;
    }[] = [];

    for (let i = 0; i < activePath.length - 1; i++) {
      const a = activeNodes[activePath[i]];
      const b = activeNodes[activePath[i + 1]];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 28) continue;

      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const fractions = len > 130 ? [0.35, 0.7] : [0.5];
      fractions.forEach((frac, idx) => {
        arrows.push({
          key: `${activePath[i]}-${activePath[i + 1]}-${idx}`,
          x: a.x + dx * frac,
          y: a.y + dy * frac,
          angle,
        });
      });
    }

    return { pathPoints: points, segmentArrows: arrows };
  }, [activePath, activeNodes]);

  return (
    <div className="rounded-3xl border border-blue-100 bg-white p-3 sm:p-5 shadow-lg shadow-blue-900/5">
      {/* Map Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {t.appSubtitle}
              </h2>
              {isNavigating && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white animate-pulse">
                  ● {t.navRunningLabel}
                </span>
              )}
              {/* Offline Status Badge */}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                  isOffline
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
                title="Map data cached in localStorage for offline use"
              >
                {isOffline ? (
                  <>
                    <WifiOff className="h-3 w-3" />
                    {language === 'en' ? 'Offline (Cached)' : 'ಆಫ್‌ಲೈನ್ (ಸಂಗ್ರಹಿಸಲಾಗಿದೆ)'}
                  </>
                ) : (
                  <>
                    <Wifi className="h-3 w-3" />
                    {language === 'en' ? 'Offline Ready' : 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ'}
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Tap any room on the floor plan to navigate'
                : 'ಮಾರ್ಗವನ್ನು ನೋಡಲು ನಕ್ಷೆಯ ಮೇಲಿನ ಯಾವುದೇ ಕೊಠಡಿಯನ್ನು ಒತ್ತಿ'}
            </p>
          </div>
        </div>

        {/* Interactive Toolbar: 3D Toggle, Follow Me GPS, & Legend Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {/* 1. 3D View Toggle Button */}
          <button
            type="button"
            onClick={() => setIs3D((prev) => !prev)}
            aria-pressed={is3D}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold border transition cursor-pointer ${
              is3D
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            {is3D ? '3D ON' : '3D'}
          </button>

          {/* 2. Follow Me Live GPS Button */}
          <button
            type="button"
            onClick={() => setFollowMe((prev) => !prev)}
            aria-pressed={followMe}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold border transition cursor-pointer ${
              followMe
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
            }`}
          >
            <LocateFixed className={`h-3.5 w-3.5 ${followMe ? 'animate-spin' : ''}`} />
            {language === 'en'
              ? followMe
                ? 'Following GPS'
                : 'Follow Me'
              : followMe
                ? 'GPS ಅನುಸರಿಸುತ್ತಿದೆ'
                : 'ನನ್ನನ್ನು ಅನುಸರಿಸಿ'}
          </button>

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

      {/* 4. Find My Friends Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-700 inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-emerald-600" />
            {language === 'en' ? 'Find My Friends:' : 'ಸ್ನೇಹಿತರನ್ನು ಹುಡುಕಿ:'}
          </span>

          <button
            type="button"
            onClick={handleGenerateShareCode}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 py-1 font-semibold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer"
          >
            <Share2 className="h-3 w-3" />
            {language === 'en' ? 'Share Code' : 'ಕೋಡ್ ಹಂಚಿಕೊಳ್ಳಿ'}
          </button>

          {myShareCode && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 font-mono font-bold text-emerald-700 border border-emerald-200">
              #{myShareCode}
              {copiedCode ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3 text-slate-400" />
              )}
            </span>
          )}
        </div>

        <form onSubmit={handleJoinFriendCode} className="flex items-center gap-1.5">
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={friendCodeInput}
            onChange={(e) => setFriendCodeInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder={language === 'en' ? '4-digit code' : '4-ಅಂಕಿಯ ಕೋಡ್'}
            aria-label="Friend 4-digit code"
            className="w-24 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-center font-mono font-bold text-slate-800 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={friendCodeInput.length !== 4}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-2.5 py-1 font-semibold text-white hover:bg-slate-900 disabled:opacity-40 transition cursor-pointer"
          >
            <UserPlus className="h-3 w-3" />
            {language === 'en' ? 'Join Code' : 'ಸೇರಿ'}
          </button>
          {joinedFriendCode && (
            <button
              type="button"
              onClick={() => {
                setJoinedFriendCode(null);
                setFriendCodeInput('');
              }}
              className="rounded-lg px-1.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              ✕
            </button>
          )}
        </form>
      </div>

      {gpsStatus === 'error' && followMe && (
        <p className="mb-2 px-1 text-[11px] font-medium text-amber-700">
          {language === 'en'
            ? 'GPS unavailable or permission denied — showing indoor floor position.'
            : 'GPS ಲಭ್ಯವಿಲ್ಲ — ಒಳಾಂಗಣ ನಕ್ಷೆಯ ಸ್ಥಾನವನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.'}
        </p>
      )}

      {/* Responsive 2D / 3D Architectural SVG Map Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
        <div
          style={{
            transform: is3D ? 'perspective(800px) rotateX(45deg)' : 'none',
            transformOrigin: 'center center',
            transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative w-full"
        >
          <svg
            viewBox="0 0 960 600"
            className="h-auto w-full select-none"
            role="img"
            aria-label="CSE Block Interactive 2D Indoor Map"
            onMouseLeave={() => setHoveredRoom(null)}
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
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="2.5"
                  floodColor="#1e3a8a"
                  floodOpacity="0.1"
                />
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
              <line
                x1="185"
                y1="160"
                x2="865"
                y2="160"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <line
                x1="185"
                y1="425"
                x2="765"
                y2="425"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <line
                x1="185"
                y1="160"
                x2="185"
                y2="425"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <line
                x1="410"
                y1="160"
                x2="410"
                y2="490"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <line
                x1="765"
                y1="160"
                x2="765"
                y2="425"
                stroke="#cbd5e1"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />

              <text
                x="580"
                y="164"
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase"
              >
                {t.corridorLabels.northWing}
              </text>
              <text
                x="580"
                y="429"
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-semibold tracking-wide uppercase"
              >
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
              <text
                x="296"
                y="295"
                textAnchor="middle"
                className="fill-emerald-700/70 text-[10.5px] font-semibold"
              >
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
              <text
                x="588"
                y="295"
                textAnchor="middle"
                className="fill-emerald-700/70 text-[11px] font-semibold"
              >
                {t.courtyardLabel}
              </text>
            </g>

            {/* North Compass Rose */}
            <g transform="translate(895, 535)">
              <circle
                cx="0"
                cy="0"
                r="18"
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <polygon points="0,-12 4,2 0,-1 -4,2" fill="#2563eb" />
              <polygon points="0,12 4,-2 0,1 -4,-2" fill="#94a3b8" />
              <text
                x="0"
                y="-13"
                textAnchor="middle"
                className="fill-blue-700 text-[8px] font-extrabold"
              >
                {t.northLabel}
              </text>
            </g>

            {/* All 15 Rooms */}
            {activeRooms.map((room) => {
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
                    fill={
                      isHovered || isDest || isStart
                        ? room.colors.hoverFill
                        : room.colors.fill
                    }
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

                  {room.id === 'library' && room.floorLabel && (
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
            {activePath.length >= 2 && (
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
                    <circle
                      cx="0"
                      cy="0"
                      r="8"
                      fill="#1d4ed8"
                      stroke="#ffffff"
                      strokeWidth="1.8"
                    />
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
              <g
                transform={`translate(${destNode.x}, ${destNode.y})`}
                className="pointer-events-none"
              >
                <circle cx="0" cy="0" r="15" fill="#ffe4e6" opacity="0.85" />
                <circle
                  cx="0"
                  cy="0"
                  r="8"
                  fill="#e11d48"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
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

            {/* Friend's Live Dot (Find My Friends) */}
            {friendPos && joinedFriendCode && (
              <g
                transform={`translate(${friendPos.x}, ${friendPos.y})`}
                className="pointer-events-none"
              >
                <circle
                  cx="0"
                  cy="0"
                  r="14"
                  fill="#10b981"
                  opacity="0.35"
                  className="animate-ping"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="9"
                  fill="#059669"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <g transform="translate(0, -23)">
                  <rect
                    x="-44"
                    y="-10"
                    width="88"
                    height="19"
                    rx="9.5"
                    fill="#047857"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    className="fill-white text-[9.5px] font-bold"
                  >
                    {language === 'en'
                      ? `Friend #${joinedFriendCode}`
                      : `ಸ್ನೇಹಿತ #${joinedFriendCode}`}
                  </text>
                </g>
              </g>
            )}

            {/* Live Moving "You are here" Blue Dot (Route / GPS) */}
            {blueDotPos && (
              <g
                transform={`translate(${blueDotPos.x}, ${blueDotPos.y})`}
                className="pointer-events-none"
              >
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
    </div>
  );
}
