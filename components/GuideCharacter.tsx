'use client';

import React, { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { Language, translations } from '@/data/translations';

interface GuideCharacterProps {
  language: Language;
  customMessage: string | null;
  onClearCustomMessage?: () => void;
}

export default function GuideCharacter({
  language,
  customMessage,
  onClearCustomMessage,
}: GuideCharacterProps) {
  const t = translations[language];
  const [isOpen, setIsOpen] = useState(true);
  const [tipIndex, setTipIndex] = useState<number | null>(null);

  const displayMessage =
    customMessage ??
    (tipIndex !== null
      ? t.naviRandomTips[tipIndex % t.naviRandomTips.length]
      : t.naviGreeting);

  const handleNextTip = () => {
    onClearCustomMessage?.();
    setTipIndex((prev) => (prev === null ? 0 : (prev + 1) % t.naviRandomTips.length));
    if (!isOpen) setIsOpen(true);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      {/* Speech Bubble */}
      {isOpen && (
        <div className="relative w-64 sm:w-72 rounded-2xl border-2 border-blue-200 bg-white p-3.5 shadow-xl shadow-blue-900/15">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                <Sparkles className="h-3 w-3" />
              </span>
              <span className="text-xs font-extrabold text-blue-700">
                {t.naviName}
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                • {t.naviRole}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Minimize Navi bubble"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-700">
            {displayMessage}
          </p>

          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={handleNextTip}
              className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 transition hover:bg-blue-100"
            >
              {t.naviNextTip} →
            </button>
          </div>

          {/* Bubble Tail */}
          <div className="absolute -bottom-2 right-7 h-4 w-4 rotate-45 border-b-2 border-r-2 border-blue-200 bg-white" />
        </div>
      )}

      {/* Animated Mascot Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={`${t.naviName} - ${t.naviRole}`}
        className="group relative flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full border-2 border-blue-200 bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-700/30 transition hover:scale-105 active:scale-95"
      >
        <svg
          viewBox="0 0 80 80"
          className="h-14 w-14 sm:h-16 sm:w-16 animate-navi-float overflow-visible"
          aria-hidden="true"
        >
          {/* Antenna */}
          <line x1="40" y1="8" x2="40" y2="17" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="6" r="4.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />

          {/* Waving Hand */}
          <g className="animate-navi-wave">
            <path
              d="M 18 45 C 9 40, 8 28, 15 26 C 20 25, 22 35, 22 42"
              fill="#bfdbfe"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          {/* Right Arm */}
          <ellipse cx="62" cy="48" rx="5" ry="9" fill="#bfdbfe" stroke="#ffffff" strokeWidth="1.8" />

          {/* Body / Head */}
          <rect
            x="18"
            y="18"
            width="44"
            height="42"
            rx="18"
            fill="#ffffff"
            stroke="#dbeafe"
            strokeWidth="2"
          />

          {/* Face Visor */}
          <rect x="24" y="26" width="32" height="22" rx="10" fill="#1e3a8a" />

          {/* Blinking Eyes */}
          <g className="animate-navi-blink">
            <circle cx="33" cy="36" r="3.4" fill="#60a5fa" />
            <circle cx="34" cy="35" r="1.2" fill="#ffffff" />
            <circle cx="47" cy="36" r="3.4" fill="#60a5fa" />
            <circle cx="48" cy="35" r="1.2" fill="#ffffff" />
          </g>

          {/* Cute Smile */}
          <path
            d="M 35 42 Q 40 46 45 42"
            fill="none"
            stroke="#93c5fd"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Cheek Blush */}
          <circle cx="28" cy="41" r="2" fill="#f472b6" opacity="0.7" />
          <circle cx="52" cy="41" r="2" fill="#f472b6" opacity="0.7" />

          {/* Base Collar */}
          <rect x="28" y="60" width="24" height="7" rx="3.5" fill="#93c5fd" />
        </svg>

        {!isOpen && (
          <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-extrabold text-slate-900 shadow">
            !
          </span>
        )}
      </button>
    </div>
  );
}
