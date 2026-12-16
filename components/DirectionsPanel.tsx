'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  Clock,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Navigation,
  Play,
  QrCode,
  RotateCcw,
  Route,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, translations } from '@/data/translations';
import { DirectionStep, NavigationResult } from '@/utils/dijkstra';

interface DirectionsPanelProps {
  result: NavigationResult | null;
  hasStart: boolean;
  hasDestination: boolean;
  language: Language;
  isNavigating: boolean;
  navProgress: number;
  hasArrived: boolean;
  onStartNavigation: () => void;
  onStopNavigation: () => void;
  onScanQrPrompt: () => void;
}

function StepIcon({ action }: { action: DirectionStep['action'] }) {
  switch (action) {
    case 'start':
      return <Flag className="h-4 w-4 text-blue-600" />;
    case 'straight':
      return <ArrowUp className="h-4 w-4 text-indigo-600" />;
    case 'left':
      return <CornerUpLeft className="h-4 w-4 text-amber-600" />;
    case 'right':
      return <CornerUpRight className="h-4 w-4 text-amber-600" />;
    case 'uturn':
      return <RotateCcw className="h-4 w-4 text-rose-600" />;
    case 'arrive':
      return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
  }
}

export default function DirectionsPanel({
  result,
  hasStart,
  hasDestination,
  language,
  isNavigating,
  navProgress,
  hasArrived,
  onStartNavigation,
  onStopNavigation,
  onScanQrPrompt,
}: DirectionsPanelProps) {
  const t = translations[language];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  const stopSpeech = () => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setActiveStepIdx(null);
  };

  useEffect(() => {
    stopSpeech();
    setTtsError(null);
  }, [result?.start, result?.destination, language]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds} ${t.secondsUnit}`;
    }
    const mins = Math.floor(seconds / 60);
    const rem = seconds % 60;
    return rem > 0
      ? `${mins} ${t.minutesUnit} ${rem} ${t.secondsUnit}`
      : `${mins} ${t.minutesUnit}`;
  };

  const handleVoiceGuide = () => {
    if (!result || result.steps.length === 0) return;

    if (isSpeaking) {
      stopSpeech();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsError(t.ttsNotSupported);
      return;
    }

    setTtsError(null);
    cancelledRef.current = false;
    window.speechSynthesis.cancel();
    setIsSpeaking(true);

    const voices = window.speechSynthesis.getVoices();
    const targetLangPrefix = language === 'kn' ? 'kn' : 'en';
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(targetLangPrefix)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      null;

    const speakStep = (idx: number) => {
      if (cancelledRef.current || idx >= result.steps.length) {
        setIsSpeaking(false);
        setActiveStepIdx(null);
        return;
      }

      setActiveStepIdx(idx);
      const utterance = new SpeechSynthesisUtterance(result.steps[idx].text);
      utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      utterance.rate = 0.96;

      utterance.onend = () => {
        if (!cancelledRef.current) {
          speakStep(idx + 1);
        }
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveStepIdx(null);
      };

      window.speechSynthesis.speak(utterance);
    };

    speakStep(0);
  };

  // Highlight step synced to live dot progress when not speaking
  const liveStepIdx =
    isNavigating && result && result.steps.length > 0
      ? Math.min(
          result.steps.length - 1,
          Math.floor(navProgress * (result.steps.length - 1))
        )
      : hasArrived && result
        ? result.steps.length - 1
        : null;

  const highlightedStepIdx = activeStepIdx ?? liveStepIdx;

  return (
    <div className="flex flex-col rounded-3xl border border-blue-100 bg-white p-4 sm:p-5 shadow-lg shadow-blue-900/5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
            <Navigation className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {t.directionsTitle}
            </h2>
            <p className="text-xs font-medium text-blue-600">
              Dijkstra Shortest-Path Engine
            </p>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {(!hasStart || !hasDestination || !result) && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-100 bg-blue-50/40 px-4 py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <Route className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">{t.noRouteTitle}</h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            {t.noRouteSubtitle}
          </p>
          {!hasStart && (
            <button
              type="button"
              onClick={onScanQrPrompt}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
            >
              <QrCode className="h-4 w-4" />
              {t.scanQrBtn}
            </button>
          )}
        </div>
      )}

      {/* Active Route */}
      {hasStart && hasDestination && result && (
        <div className="space-y-4">
          {/* Distance & Time Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-3.5 text-white shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-medium text-blue-100">
                <Route className="h-3.5 w-3.5" />
                <span>{t.totalDistance}</span>
              </div>
              <p className="mt-1 text-2xl font-extrabold">
                {result.totalDistance}
                <span className="ml-1 text-sm font-semibold text-blue-100">
                  {t.metersUnit}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5 text-slate-900">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                <Clock className="h-3.5 w-3.5" />
                <span>{t.estimatedTime}</span>
              </div>
              <p className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
                {result.totalDistance === 0
                  ? '0 ' + t.secondsUnit
                  : formatTime(result.estimatedSeconds)}
              </p>
            </div>
          </div>

          {/* Action Buttons: Start Navigation (Live Blue Dot) + Start Voice Guide */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {result.totalDistance > 0 && (
              <button
                type="button"
                onClick={isNavigating ? onStopNavigation : onStartNavigation}
                className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold shadow-sm transition active:scale-[0.98] ${
                  isNavigating
                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {isNavigating ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    <span>{t.stopNavBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>{t.startNavBtn}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleVoiceGuide}
              className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold shadow-sm transition active:scale-[0.98] ${
                result.totalDistance === 0 ? 'sm:col-span-2' : ''
              } ${
                isSpeaking
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-4 w-4" />
                  <span>{t.stopSpeakingBtn}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>{t.speakDirectionsBtn}</span>
                </>
              )}
            </button>
          </div>

          {/* Live Blue Dot Progress Bar */}
          {(isNavigating || hasArrived) && result.totalDistance > 0 && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-emerald-800">
                <span>
                  {hasArrived ? t.navArrivedLabel : t.navRunningLabel}
                </span>
                <span>{Math.round(navProgress * 100)}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-100"
                  style={{ width: `${Math.round(navProgress * 100)}%` }}
                />
              </div>
            </div>
          )}

          {ttsError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-200">
              {ttsError}
            </p>
          )}

          {/* Turn-by-Turn Steps List */}
          <ol className="space-y-2.5">
            {result.steps.map((step, index) => {
              const isHighlighted = highlightedStepIdx === index;
              return (
                <li
                  key={step.id}
                  className={`flex items-start gap-3 rounded-2xl border p-3 transition ${
                    isHighlighted
                      ? 'border-blue-500 bg-blue-50 shadow-sm ring-2 ring-blue-200'
                      : step.action === 'arrive'
                        ? 'border-emerald-200 bg-emerald-50/60'
                        : 'border-slate-100 bg-slate-50/70'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                      step.action === 'arrive'
                        ? 'bg-emerald-600 text-white'
                        : step.action === 'start'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="flex flex-1 items-center justify-between gap-2 pt-0.5">
                    <p className="text-sm font-semibold text-slate-800 leading-snug">
                      {step.text}
                    </p>
                    <span className="shrink-0 rounded-lg bg-white p-1.5 shadow-xs border border-slate-100">
                      <StepIcon action={step.action} />
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
