'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Search, Sparkles, X } from 'lucide-react';
import { matchRoomFromQuery, ROOMS, RoomId, RoomInfo } from '@/data/floorGraph';
import { Language, translations } from '@/data/translations';

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SearchBarProps {
  language: Language;
  onSelectDestination: (roomId: RoomId) => void;
  onVoiceStart?: () => void;
}

export default function SearchBar({
  language,
  onSelectDestination,
  onVoiceStart,
}: SearchBarProps) {
  const t = translations[language];
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<{
    type: 'info' | 'error' | 'success';
    message: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const filteredRooms: RoomInfo[] = query.trim()
    ? ROOMS.filter((room) => {
        const q = query.toLowerCase().trim();
        return (
          room.name.en.toLowerCase().includes(q) ||
          room.name.kn.toLowerCase().includes(q) ||
          room.aliases.some((alias) => alias.toLowerCase().includes(q))
        );
      })
    : ROOMS;

  const handlePickRoom = (room: RoomInfo) => {
    setQuery(room.shortLabel[language]);
    setIsOpen(false);
    setVoiceFeedback(null);
    onSelectDestination(room.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = matchRoomFromQuery(query);
    if (matched) {
      handlePickRoom(matched);
    } else if (filteredRooms.length > 0) {
      handlePickRoom(filteredRooms[0]);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceFeedback({
        type: 'error',
        message: t.voiceNotSupported,
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognitionRef.current = recognition;
    setIsListening(true);
    setVoiceFeedback({ type: 'info', message: t.voiceListening });
    onVoiceStart?.();

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      setQuery(transcript);
      const matched = matchRoomFromQuery(transcript);
      if (matched) {
        setVoiceFeedback({
          type: 'success',
          message: `${t.voiceHeard}: "${transcript}" → ${matched.shortLabel[language]}`,
        });
        setIsOpen(false);
        onSelectDestination(matched.id);
      } else {
        setVoiceFeedback({
          type: 'error',
          message: `${t.voiceHeard}: "${transcript}". ${t.voiceNoMatch}`,
        });
        setIsOpen(true);
      }
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceFeedback({
        type: 'error',
        message: t.voiceNoMatch,
      });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceFeedback({
        type: 'error',
        message: t.voiceNotSupported,
      });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-500" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              if (voiceFeedback) setVoiceFeedback(null);
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full rounded-2xl border-2 border-blue-100 bg-white py-3 pl-11 pr-10 text-sm sm:text-base font-medium text-slate-800 shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setVoiceFeedback(null);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Voice Search Mic Button */}
        <button
          type="button"
          onClick={handleVoiceInput}
          title={t.voiceBtnTitle}
          aria-label={t.voiceBtnTitle}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-semibold shadow-sm transition active:scale-95 ${
            isListening
              ? 'animate-pulse bg-rose-600 text-white ring-4 ring-rose-300'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isListening ? (
            <MicOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </button>
      </form>

      {/* Voice Feedback Banner */}
      {voiceFeedback && (
        <div
          className={`mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium ${
            voiceFeedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : voiceFeedback.type === 'error'
                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{voiceFeedback.message}</span>
        </div>
      )}

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && filteredRooms.length > 0 && (
        <div className="absolute left-0 right-14 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-blue-100 bg-white p-1.5 shadow-xl shadow-blue-900/10">
          {filteredRooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => handlePickRoom(room)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-blue-50"
            >
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {room.name[language]}
                </p>
                <p className="text-xs text-slate-500">
                  {room.description[language]}
                </p>
              </div>
              <span
                className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${room.colors.badgeBg} ${room.colors.badgeText}`}
              >
                {room.shortLabel[language]}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
