'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Languages,
  MapPin,
  QrCode,
  RotateCcw,
  ScanLine,
} from 'lucide-react';
import DirectionsPanel from '@/components/DirectionsPanel';
import GuideCharacter from '@/components/GuideCharacter';
import MapView from '@/components/MapView';
import SearchBar from '@/components/SearchBar';
import { GRAPH_NODES, ROOM_MAP, ROOMS, RoomId } from '@/data/floorGraph';
import { Language, translations } from '@/data/translations';
import { findShortestPath } from '@/utils/dijkstra';

export default function HomePage() {
  const [language, setLanguage] = useState<Language>('en');
  const [startLocation, setStartLocation] = useState<RoomId | null>(null);
  const [destination, setDestination] = useState<RoomId | null>(null);
  const [isScanningQr, setIsScanningQr] = useState(false);
  const [qrSuccessBanner, setQrSuccessBanner] = useState(false);
  const [naviMessage, setNaviMessage] = useState<string | null>(null);

  // Live Blue Dot Navigation state
  const [isNavigating, setIsNavigating] = useState(false);
  const [livePosition, setLivePosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [navProgress, setNavProgress] = useState(0);
  const [hasArrived, setHasArrived] = useState(false);

  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const t = translations[language];

  const stopLiveNavigation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setIsNavigating(false);
    setLivePosition(null);
    setNavProgress(0);
    setHasArrived(false);
  }, []);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const navigationResult = useMemo(() => {
    if (!startLocation || !destination) return null;
    return findShortestPath(startLocation, destination, language);
  }, [startLocation, destination, language]);

  // Reset live dot animation whenever route changes
  useEffect(() => {
    stopLiveNavigation();
  }, [startLocation, destination, stopLiveNavigation]);

  useEffect(() => {
    if (!startLocation || !destination || !navigationResult) return;
    if (startLocation === destination) {
      setNaviMessage(translations[language].naviTipSame);
    } else {
      setNaviMessage(
        translations[language].naviTipRoute(
          ROOM_MAP[destination].shortLabel[language],
          navigationResult.totalDistance
        )
      );
    }
  }, [startLocation, destination, navigationResult, language]);

  const handleStartNavigation = useCallback(() => {
    if (!navigationResult || navigationResult.path.length < 2) return;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
    }

    const points = navigationResult.path
      .map((id) => GRAPH_NODES[id])
      .filter(Boolean);

    if (points.length < 2) return;

    // Precompute cumulative pixel lengths for smooth constant-speed movement
    const segments: {
      ax: number;
      ay: number;
      bx: number;
      by: number;
      startDist: number;
      endDist: number;
    }[] = [];
    let totalLen = 0;

    for (let i = 0; i < points.length - 1; i++) {
      const len = Math.hypot(
        points[i + 1].x - points[i].x,
        points[i + 1].y - points[i].y
      );
      segments.push({
        ax: points[i].x,
        ay: points[i].y,
        bx: points[i + 1].x,
        by: points[i + 1].y,
        startDist: totalLen,
        endDist: totalLen + len,
      });
      totalLen += len;
    }

    if (totalLen <= 0) return;

    const durationMs = Math.max(3500, Math.min(8500, totalLen * 9));
    let startTime: number | null = null;

    setIsNavigating(true);
    setHasArrived(false);
    setNavProgress(0);
    setLivePosition({ x: points[0].x, y: points[0].y });

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const targetDist = progress * totalLen;

      const seg =
        segments.find((s) => targetDist <= s.endDist) ??
        segments[segments.length - 1];
      const segLen = seg.endDist - seg.startDist || 1;
      const localT = Math.min(1, Math.max(0, (targetDist - seg.startDist) / segLen));

      setLivePosition({
        x: seg.ax + (seg.bx - seg.ax) * localT,
        y: seg.ay + (seg.by - seg.ay) * localT,
      });
      setNavProgress(progress);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        setIsNavigating(false);
        setHasArrived(true);
        setNaviMessage(translations[language].navArrivedLabel);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, [navigationResult, language]);

  const handleScanQr = () => {
    if (isScanningQr) return;
    setIsScanningQr(true);
    setQrSuccessBanner(false);

    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);

    scanTimerRef.current = setTimeout(() => {
      setIsScanningQr(false);
      setStartLocation('entrance');
      setQrSuccessBanner(true);
      setNaviMessage(translations[language].naviTipQrDone);

      toastTimerRef.current = setTimeout(() => {
        setQrSuccessBanner(false);
      }, 4500);
    }, 2000);
  };

  // When searching, tapping a room, or asking Navi AI, auto-default start to Entrance if unset
  const handleSelectDestination = useCallback(
    (roomId: RoomId) => {
      setStartLocation((prevStart) => prevStart ?? 'entrance');
      setDestination(roomId);
    },
    []
  );

  const handleSwap = () => {
    if (!startLocation && !destination) return;
    const prevStart = startLocation;
    const prevDest = destination;
    setStartLocation(prevDest);
    setDestination(prevStart);
  };

  const handleReset = () => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    stopLiveNavigation();
    setIsScanningQr(false);
    setQrSuccessBanner(false);
    setStartLocation(null);
    setDestination(null);
    setNaviMessage(null);
  };

  const handleSetLanguage = (nextLang: Language) => {
    if (nextLang === language) return;
    setLanguage(nextLang);
    setNaviMessage(translations[nextLang].naviTipLanguage);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50/70 pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-blue-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-600/25">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900">
                  {t.appTitle}
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-200">
                  {t.buildingBadge}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-blue-600">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Top-right EN / ಕನ್ನಡ Language Toggle */}
            <div
              role="group"
              aria-label="Language toggle EN / ಕನ್ನಡ"
              className="inline-flex items-center rounded-xl border-2 border-blue-200 bg-blue-50 p-0.5 shadow-xs"
            >
              <Languages className="ml-2 mr-1 hidden h-4 w-4 text-blue-600 sm:block" />
              <button
                type="button"
                onClick={() => handleSetLanguage('en')}
                className={`rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-extrabold transition ${
                  language === 'en'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-blue-800 hover:bg-blue-100'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleSetLanguage('kn')}
                className={`rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-extrabold transition ${
                  language === 'kn'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-blue-800 hover:bg-blue-100'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleReset}
              title={t.resetBtn}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 active:scale-95"
            >
              <RotateCcw className="h-4 w-4 text-slate-500" />
              <span className="hidden sm:inline">{t.resetBtn}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6">
        {/* QR Success Toast */}
        {qrSuccessBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <span className="text-sm sm:text-base font-bold">
                {t.qrSuccessToast}
              </span>
            </div>
            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
              Entrance
            </span>
          </div>
        )}

        {/* Top Control Card */}
        <section className="rounded-3xl border border-blue-100 bg-white p-4 sm:p-5 shadow-lg shadow-blue-900/5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <button
                type="button"
                onClick={handleScanQr}
                disabled={isScanningQr}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 px-5 py-4 text-sm sm:text-base font-extrabold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99] disabled:opacity-75"
              >
                <QrCode className="h-6 w-6 shrink-0" />
                <span>{t.scanQrBtn}</span>
              </button>
            </div>

            <div className="lg:col-span-8">
              <SearchBar
                language={language}
                onSelectDestination={handleSelectDestination}
                onVoiceStart={() => setNaviMessage(t.naviTipVoice)}
              />
            </div>
          </div>

          {/* Start / Swap / Destination Row */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-11 md:items-end">
            <div className="md:col-span-4">
              <label
                htmlFor="start-select"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-blue-700"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                {t.startLabel}
              </label>
              <select
                id="start-select"
                value={startLocation ?? ''}
                onChange={(e) =>
                  setStartLocation((e.target.value || null) as RoomId | null)
                }
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
              >
                <option value="">{t.selectStartPlaceholder}</option>
                {ROOMS.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name[language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-center md:col-span-1">
              <button
                type="button"
                onClick={handleSwap}
                disabled={!startLocation && !destination}
                title={t.swapBtn}
                aria-label={t.swapBtn}
                className="flex h-11 w-full md:w-11 items-center justify-center gap-2 rounded-2xl border-2 border-blue-200 bg-blue-50 text-blue-700 font-bold transition hover:bg-blue-100 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span className="text-xs md:hidden">{t.swapBtn}</span>
              </button>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="dest-select"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-rose-600"
              >
                <MapPin className="h-3.5 w-3.5" />
                {t.destLabel}
              </label>
              <select
                id="dest-select"
                value={destination ?? ''}
                onChange={(e) =>
                  setDestination((e.target.value || null) as RoomId | null)
                }
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
              >
                <option value="">{t.selectDestPlaceholder}</option>
                {ROOMS.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name[language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.resetBtn}</span>
              </button>
            </div>
          </div>

          {/* Quick-Tap Chips for All Rooms */}
          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
              {t.quickRoomsLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {ROOMS.map((room) => {
                const isDest = destination === room.id;
                const isStart = startLocation === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleSelectDestination(room.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold transition active:scale-95 ${
                      isDest
                        ? 'bg-rose-600 text-white shadow-sm'
                        : isStart
                          ? 'bg-blue-600 text-white shadow-sm'
                          : `${room.colors.badgeBg} ${room.colors.badgeText} hover:opacity-85`
                    }`}
                  >
                    {room.shortLabel[language]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main Workspace: 2D Map + Step-by-Step Directions */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 xl:col-span-8">
            <MapView
              startLocation={startLocation}
              destination={destination}
              path={navigationResult?.path ?? []}
              language={language}
              livePosition={livePosition}
              isNavigating={isNavigating}
              onSelectRoom={handleSelectDestination}
            />
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <DirectionsPanel
              result={navigationResult}
              hasStart={Boolean(startLocation)}
              hasDestination={Boolean(destination)}
              language={language}
              isNavigating={isNavigating}
              navProgress={navProgress}
              hasArrived={hasArrived}
              onStartNavigation={handleStartNavigation}
              onStopNavigation={stopLiveNavigation}
              onScanQrPrompt={handleScanQr}
            />
          </div>
        </section>
      </main>

      {/* Talking AI Guide "Navi" */}
      <GuideCharacter
        language={language}
        startLocation={startLocation}
        customMessage={naviMessage}
        onNavigateToRoom={handleSelectDestination}
      />

      {/* QR Scan Simulation Modal */}
      {isScanningQr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t.scanningTitle}
        >
          <div className="w-full max-w-sm rounded-3xl border border-blue-100 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              <ScanLine className="h-4 w-4 animate-pulse" />
              <span>CSE Block • Checkpoint</span>
            </div>

            <div className="relative mx-auto mb-5 flex h-52 w-52 items-center justify-center overflow-hidden rounded-2xl border-4 border-blue-600 bg-slate-950 p-5">
              <svg viewBox="0 0 100 100" className="h-full w-full text-white">
                <rect x="6" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="13" y="13" width="12" height="12" fill="currentColor" />
                <rect x="68" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="75" y="13" width="12" height="12" fill="currentColor" />
                <rect x="6" y="68" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="13" y="75" width="12" height="12" fill="currentColor" />
                <rect x="42" y="10" width="8" height="8" fill="currentColor" />
                <rect x="52" y="22" width="8" height="8" fill="currentColor" />
                <rect x="40" y="38" width="18" height="18" rx="2" fill="currentColor" />
                <rect x="12" y="44" width="10" height="10" fill="currentColor" />
                <rect x="66" y="42" width="12" height="12" fill="currentColor" />
                <rect x="82" y="54" width="10" height="10" fill="currentColor" />
                <rect x="44" y="68" width="10" height="10" fill="currentColor" />
                <rect x="64" y="70" width="14" height="14" fill="currentColor" />
                <rect x="82" y="80" width="10" height="10" fill="currentColor" />
              </svg>

              <div className="animate-qr-scan absolute left-2 right-2 h-1 rounded-full bg-cyan-400 shadow-[0_0_12px_3px_rgba(34,211,238,0.85)]" />
            </div>

            <h3 className="text-lg font-extrabold text-slate-900">
              {t.scanningTitle}
            </h3>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {t.scanningSubtitle}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
