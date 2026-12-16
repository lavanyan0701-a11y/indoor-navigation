'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { matchRoomFromQuery, RoomId } from '@/data/floorGraph';
import { Language, translations } from '@/data/translations';
import { buildAiSpokenRoute, findShortestPath } from '@/utils/dijkstra';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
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

interface ChatMessage {
  id: string;
  sender: 'user' | 'navi';
  text: string;
}

interface GuideCharacterProps {
  language: Language;
  startLocation: RoomId | null;
  customMessage: string | null;
  onNavigateToRoom: (roomId: RoomId) => void;
}

export default function GuideCharacter({
  language,
  startLocation,
  customMessage,
  onNavigateToRoom,
}: GuideCharacterProps) {
  const t = translations[language];
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-navi',
      sender: 'navi',
      text: translations.en.naviGreeting,
    },
  ]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldRelistenRef = useRef(false);
  const isChatOpenRef = useRef(isChatOpen);
  const languageRef = useRef(language);
  const startLocationRef = useRef(startLocation);

  isChatOpenRef.current = isChatOpen;
  languageRef.current = language;
  startLocationRef.current = startLocation;

  // Sync initial greeting when language toggles and user hasn't chatted yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'init-navi') {
        return [{ id: 'init-navi', sender: 'navi', text: translations[language].naviGreeting }];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimTranscript, isChatOpen]);

  useEffect(() => {
    return () => {
      shouldRelistenRef.current = false;
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === 'undefined') return;

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    const lang = languageRef.current;
    const strings = translations[lang];

    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, sender: 'navi', text: strings.voiceNotSupported },
      ]);
      shouldRelistenRef.current = false;
      return;
    }

    // Stop any existing speech or recognition before opening mic
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    recognitionRef.current?.stop();

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    recognitionRef.current = recognition;

    let handledFinal = false;

    recognition.onresult = (event) => {
      let combined = '';
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          isFinal = true;
        }
      }

      const trimmed = combined.trim();
      setInterimTranscript(trimmed);

      if (isFinal && trimmed && !handledFinal) {
        handledFinal = true;
        setInterimTranscript('');
        setIsListening(false);
        recognition.stop();
        handleUserQueryRef.current(trimmed, true);
      }
    };

    recognition.onerror = (ev) => {
      setIsListening(false);
      setInterimTranscript('');
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        shouldRelistenRef.current = false;
        setMessages((prev) => [
          ...prev,
          { id: `mic-err-${Date.now()}`, sender: 'navi', text: strings.voiceNotSupported },
        ]);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
    };

    try {
      setIsListening(true);
      setInterimTranscript('');
      recognition.start();
    } catch {
      setIsListening(false);
      shouldRelistenRef.current = false;
    }
  }, []);

  const speakText = useCallback(
    (text: string, relistenAfter: boolean) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }

      window.speechSynthesis.cancel();
      const lang = languageRef.current;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';

      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === 'kn' ? 'kn' : 'en';
      const matchingVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
        null;
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
      utterance.rate = 0.98;

      setIsSpeaking(true);

      utterance.onend = () => {
        setIsSpeaking(false);
        if (relistenAfter && shouldRelistenRef.current && isChatOpenRef.current) {
          setTimeout(() => {
            if (shouldRelistenRef.current && isChatOpenRef.current) {
              startListening();
            }
          }, 300);
        }
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [startListening]
  );

  const handleUserQuery = useCallback(
    (rawQuery: string, fromVoice: boolean) => {
      const cleaned = rawQuery.trim();
      if (!cleaned) return;

      const lang = languageRef.current;
      const strings = translations[lang];
      const matched = matchRoomFromQuery(cleaned);

      let replyText = strings.naviUnknownReply;
      if (matched) {
        const effectiveStart: RoomId = startLocationRef.current ?? 'entrance';
        onNavigateToRoom(matched.id);
        const navResult = findShortestPath(effectiveStart, matched.id, lang);
        replyText = buildAiSpokenRoute(navResult, lang);
      }

      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, sender: 'user', text: cleaned },
        { id: `n-${Date.now() + 1}`, sender: 'navi', text: replyText },
      ]);

      shouldRelistenRef.current = fromVoice;
      speakText(replyText, fromVoice);
    },
    [onNavigateToRoom, speakText]
  );

  const handleUserQueryRef = useRef(handleUserQuery);
  handleUserQueryRef.current = handleUserQuery;

  const handleToggleMic = () => {
    if (isListening) {
      shouldRelistenRef.current = false;
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript('');
      return;
    }
    shouldRelistenRef.current = true;
    startListening();
  };

  const handleTestVoice = () => {
    shouldRelistenRef.current = false;
    const msg = t.naviTestVoiceMessage;
    setMessages((prev) => [
      ...prev,
      { id: `tv-${Date.now()}`, sender: 'navi', text: msg },
    ]);
    speakText(msg, false);
  };

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const query = inputText;
    setInputText('');
    handleUserQuery(query, false);
  };

  const handleCloseChat = () => {
    shouldRelistenRef.current = false;
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimTranscript('');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setIsChatOpen(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {/* Expanded Talking AI Chat Drawer */}
      {isChatOpen && (
        <div
          className="flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border-2 border-blue-200 bg-white shadow-2xl shadow-blue-900/20"
          role="dialog"
          aria-label={`${t.naviName} ${t.naviRole}`}
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <Sparkles className="h-4 w-4 text-yellow-300" />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">
                  {t.naviName} • AI
                </p>
                <p className="text-[11px] font-medium text-blue-100">
                  {isListening
                    ? t.naviListeningLabel
                    : isSpeaking
                      ? t.naviSpeakingLabel
                      : t.naviRole}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Test Voice Button */}
              <button
                type="button"
                onClick={handleTestVoice}
                className="inline-flex items-center gap-1 rounded-xl bg-white/20 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/30 active:scale-95"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{t.naviTestVoiceBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleCloseChat}
                aria-label="Close Navi chat"
                className="rounded-xl p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div className="flex max-h-64 min-h-48 flex-col gap-2.5 overflow-y-auto bg-slate-50/80 p-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-medium leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-blue-600 text-white'
                      : 'rounded-bl-sm border border-blue-100 bg-white text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Live Speech Transcript Preview */}
            {isListening && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 animate-pulse">
                  {interimTranscript ? `"${interimTranscript}"` : t.naviListeningLabel}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3 pt-2.5 pb-1">
            {(['Library', 'Canteen', 'Room 301', 'Principal Office'] as const).map(
              (sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleUserQuery(`Where is ${sample}?`, false)}
                  className="rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700 transition hover:bg-blue-100"
                >
                  {sample}
                </button>
              )
            )}
          </div>

          {/* Input + Big Mic + Send Controls */}
          <form
            onSubmit={handleSubmitText}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <button
              type="button"
              onClick={handleToggleMic}
              title={t.naviMicTitle}
              aria-label={t.naviMicTitle}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition active:scale-95 ${
                isListening
                  ? 'animate-pulse bg-rose-600 text-white ring-4 ring-rose-200'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.naviChatPlaceholder}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
            />

            <button
              type="submit"
              aria-label={t.naviSendBtn}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 active:scale-95 disabled:opacity-40"
              disabled={!inputText.trim()}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <p className="bg-slate-50 px-3 pb-2 text-center text-[10px] font-medium text-slate-400">
            {t.naviAutoListenHint}
          </p>
        </div>
      )}

      {/* Closed Teaser Bubble */}
      {!isChatOpen && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          className="relative hidden sm:flex items-center gap-2 rounded-2xl border-2 border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-lg shadow-blue-900/10 transition hover:border-blue-400"
        >
          <MessageCircle className="h-4 w-4 text-blue-600" />
          <span className="max-w-[210px] truncate">
            {customMessage ?? t.naviGreeting}
          </span>
        </button>
      )}

      {/* Floating Navi AI Button */}
      <button
        type="button"
        onClick={() => (isChatOpen ? handleCloseChat() : setIsChatOpen(true))}
        aria-label={t.naviOpenChatLabel}
        className="group relative flex items-center gap-2 rounded-full border-2 border-blue-200 bg-gradient-to-br from-blue-500 to-blue-700 p-1.5 pr-4 text-white shadow-xl shadow-blue-700/30 transition hover:scale-105 active:scale-95"
      >
        <svg
          viewBox="0 0 80 80"
          className="h-12 w-12 sm:h-14 sm:w-14 animate-navi-float overflow-visible"
          aria-hidden="true"
        >
          <line x1="40" y1="8" x2="40" y2="17" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="6" r="4.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
          <g className="animate-navi-wave">
            <path
              d="M 18 45 C 9 40, 8 28, 15 26 C 20 25, 22 35, 22 42"
              fill="#bfdbfe"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          <ellipse cx="62" cy="48" rx="5" ry="9" fill="#bfdbfe" stroke="#ffffff" strokeWidth="1.8" />
          <rect x="18" y="18" width="44" height="42" rx="18" fill="#ffffff" stroke="#dbeafe" strokeWidth="2" />
          <rect x="24" y="26" width="32" height="22" rx="10" fill="#1e3a8a" />
          <g className="animate-navi-blink">
            <circle cx="33" cy="36" r="3.4" fill="#60a5fa" />
            <circle cx="34" cy="35" r="1.2" fill="#ffffff" />
            <circle cx="47" cy="36" r="3.4" fill="#60a5fa" />
            <circle cx="48" cy="35" r="1.2" fill="#ffffff" />
          </g>
          <path d="M 35 42 Q 40 46 45 42" fill="none" stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="28" cy="41" r="2" fill="#f472b6" opacity="0.7" />
          <circle cx="52" cy="41" r="2" fill="#f472b6" opacity="0.7" />
          <rect x="28" y="60" width="24" height="7" rx="3.5" fill="#93c5fd" />
        </svg>

        <div className="text-left">
          <p className="text-xs sm:text-sm font-extrabold leading-tight">
            {t.naviName}
          </p>
          <p className="text-[10px] font-semibold text-blue-100">
            {isListening ? 'MIC ON' : 'AI Voice'}
          </p>
        </div>
      </button>
    </div>
  );
}
