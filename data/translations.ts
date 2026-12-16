export type Language = 'en' | 'kn';

export interface TranslationStrings {
  appTitle: string;
  appSubtitle: string;
  buildingBadge: string;
  scanQrBtn: string;
  scanningTitle: string;
  scanningSubtitle: string;
  qrSuccessToast: string;
  startLabel: string;
  destLabel: string;
  selectStartPlaceholder: string;
  selectDestPlaceholder: string;
  searchPlaceholder: string;
  voiceBtnTitle: string;
  voiceListening: string;
  voiceNotSupported: string;
  voiceNoMatch: string;
  voiceHeard: string;
  swapBtn: string;
  resetBtn: string;
  quickRoomsLabel: string;
  youAreHere: string;
  destinationBadge: string;
  courtyardLabel: string;
  northLabel: string;
  corridorLabels: {
    mainSouth: string;
    northWing: string;
    westWing: string;
    eastWing: string;
    centralWalkway: string;
  };
  directionsTitle: string;
  noRouteTitle: string;
  noRouteSubtitle: string;
  sameLocationMsg: string;
  totalDistance: string;
  estimatedTime: string;
  metersUnit: string;
  secondsUnit: string;
  minutesUnit: string;
  startNavBtn: string;
  stopNavBtn: string;
  navRunningLabel: string;
  navArrivedLabel: string;
  speakDirectionsBtn: string;
  stopSpeakingBtn: string;
  ttsNotSupported: string;
  stepStart: (place: string) => string;
  stepGoStraight: (dist: number, corridor: string) => string;
  stepTurnLeft: (dist: number, corridor: string) => string;
  stepTurnRight: (dist: number, corridor: string) => string;
  stepTurnAround: (dist: number, corridor: string) => string;
  stepArrive: (place: string) => string;
  naviName: string;
  naviRole: string;
  naviGreeting: string;
  naviChatPlaceholder: string;
  naviSendBtn: string;
  naviTestVoiceBtn: string;
  naviTestVoiceMessage: string;
  naviUnknownReply: string;
  naviListeningLabel: string;
  naviSpeakingLabel: string;
  naviAutoListenHint: string;
  naviMicTitle: string;
  naviOpenChatLabel: string;
  naviTipQrDone: string;
  naviTipVoice: string;
  naviTipRoute: (dest: string, dist: number) => string;
  naviTipSame: string;
  naviTipLanguage: string;
  legendStart: string;
  legendDest: string;
  legendPath: string;
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    appTitle: 'Smart Indoor Navigation',
    appSubtitle: 'CSE Block • Campus Wayfinder',
    buildingBadge: 'GPS-Free Indoor Navigation',
    scanQrBtn: '📷 Scan QR at Entrance',
    scanningTitle: 'Scanning Entrance QR Code...',
    scanningSubtitle: 'Calibrating indoor position via Entrance checkpoint',
    qrSuccessToast: 'You are at Entrance',
    startLabel: 'Start Location',
    destLabel: 'Destination',
    selectStartPlaceholder: 'Choose starting room...',
    selectDestPlaceholder: 'Where do you want to go?',
    searchPlaceholder: 'Search Library, Canteen, Room 301',
    voiceBtnTitle: 'Voice Search (say "Take me to Lab 1")',
    voiceListening: 'Listening... Say "Take me to Lab 1"',
    voiceNotSupported: 'Speech recognition is not supported in this browser. Try Chrome or Edge!',
    voiceNoMatch: 'Could not match a room from voice input. Try Library, Canteen, or Room 301.',
    voiceHeard: 'Heard',
    swapBtn: 'Swap Start / Destination',
    resetBtn: 'Reset',
    quickRoomsLabel: 'All Rooms & Facilities (Tap to Navigate)',
    youAreHere: 'You are here',
    destinationBadge: 'Destination',
    courtyardLabel: 'Open Courtyard',
    northLabel: 'N',
    corridorLabels: {
      mainSouth: 'Main South Corridor',
      northWing: 'North Academic & Lab Wing',
      westWing: 'West Classroom & Hall Wing',
      eastWing: 'East Admin & Facility Wing',
      centralWalkway: 'Central Atrium Walkway',
    },
    directionsTitle: 'Step-by-Step Directions',
    noRouteTitle: 'Select Start & Destination',
    noRouteSubtitle: 'Search a room, scan the Entrance QR, or ask Navi AI to draw the shortest path.',
    sameLocationMsg: 'You are already at your destination!',
    totalDistance: 'Total Distance',
    estimatedTime: 'Est. Walk Time',
    metersUnit: 'm',
    secondsUnit: 'sec',
    minutesUnit: 'min',
    startNavBtn: 'Start Navigation',
    stopNavBtn: 'Stop Navigation',
    navRunningLabel: 'Live Navigation Active',
    navArrivedLabel: 'Arrived at Destination!',
    speakDirectionsBtn: 'Start Voice Guide',
    stopSpeakingBtn: 'Stop Voice Guide',
    ttsNotSupported: 'Text-to-Speech is not supported in this browser.',
    stepStart: (place) => `Start at ${place}`,
    stepGoStraight: (dist, corridor) => `Go straight ${dist}m along ${corridor}`,
    stepTurnLeft: (dist, corridor) => `Turn left and walk ${dist}m along ${corridor}`,
    stepTurnRight: (dist, corridor) => `Turn right and walk ${dist}m along ${corridor}`,
    stepTurnAround: (dist, corridor) => `Turn around and walk ${dist}m along ${corridor}`,
    stepArrive: (place) => `You have reached ${place}`,
    naviName: 'Navi',
    naviRole: 'Talking AI Guide',
    naviGreeting: 'Hello! I am Navi. Ask me "Where is library?" or tap the Mic to speak!',
    naviChatPlaceholder: 'Ask e.g. "Where is library?" or "Room 301"...',
    naviSendBtn: 'Send',
    naviTestVoiceBtn: 'Test Voice',
    naviTestVoiceMessage: 'Hello! I am Navi, ask me where is library or canteen.',
    naviUnknownReply: 'Sorry, try Library, Canteen, or Room 301',
    naviListeningLabel: 'Listening... Speak now',
    naviSpeakingLabel: 'Navi is speaking...',
    naviAutoListenHint: 'Mic auto-listens after Navi finishes speaking',
    naviMicTitle: 'Click to speak to Navi',
    naviOpenChatLabel: 'Chat with Navi AI',
    naviTipQrDone: 'Position set to Entrance! Ask me where you want to go.',
    naviTipVoice: 'Listening! Try saying "Where is library?" or "Take me to Lab 1".',
    naviTipRoute: (dest, dist) => `Shortest route to ${dest} (${dist}m) is on the map!`,
    naviTipSame: 'You are already right there!',
    naviTipLanguage: 'Switched to English! Ask me where any room is.',
    legendStart: 'You are here',
    legendDest: 'Destination',
    legendPath: 'Shortest Path',
  },
  kn: {
    appTitle: 'ಸ್ಮಾರ್ಟ್ ಒಳಾಂಗಣ ಮಾರ್ಗದರ್ಶಿ',
    appSubtitle: 'ಸಿಎಸ್‌ಇ ಬ್ಲಾಕ್ • ಕ್ಯಾಂಪಸ್ ಮಾರ್ಗದರ್ಶಕ',
    buildingBadge: 'ಜಿಪಿಎಸ್-ರಹಿತ ಒಳಾಂಗಣ ನ್ಯಾವಿಗೇಷನ್',
    scanQrBtn: '📷 ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    scanningTitle: 'ಪ್ರವೇಶದ್ವಾರದ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದೆ...',
    scanningSubtitle: 'ಪ್ರವೇಶದ್ವಾರದ ಮೂಲಕ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಲಾಗುತ್ತಿದೆ',
    qrSuccessToast: 'ನೀವು ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿದ್ದೀರಿ',
    startLabel: 'ಪ್ರಾರಂಭದ ಸ್ಥಳ',
    destLabel: 'ಗಮ್ಯಸ್ಥಾನ',
    selectStartPlaceholder: 'ಪ್ರಾರಂಭದ ಕೊಠಡಿ ಆರಿಸಿ...',
    selectDestPlaceholder: 'ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?',
    searchPlaceholder: 'ಗ್ರಂಥಾಲಯ, ಕ್ಯಾಂಟೀನ್, ಕೊಠಡಿ 301 ಹುಡುಕಿ',
    voiceBtnTitle: 'ಧ್ವನಿ ಹುಡುಕಾಟ ("Where is library?" ಎಂದು ಹೇಳಿ)',
    voiceListening: 'ಕೇಳುತ್ತಿದೆ... "Library" ಅಥವಾ "Canteen" ಎಂದು ಹೇಳಿ',
    voiceNotSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. Chrome ಬಳಸಿ!',
    voiceNoMatch: 'ಕೊಠಡಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. ಗ್ರಂಥಾಲಯ, ಕ್ಯಾಂಟೀನ್, ಅಥವಾ ಕೊಠಡಿ 301 ಪ್ರಯತ್ನಿಸಿ.',
    voiceHeard: 'ಕೇಳಿಸಿದ್ದು',
    swapBtn: 'ಪ್ರಾರಂಭ / ಗಮ್ಯಸ್ಥಾನ ಬದಲಿಸಿ',
    resetBtn: 'ಮರುಹೊಂದಿಸಿ',
    quickRoomsLabel: 'ಎಲ್ಲಾ ಕೊಠಡಿಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು (ಒತ್ತಿ ಆಯ್ಕೆಮಾಡಿ)',
    youAreHere: 'ನೀವು ಇಲ್ಲಿದ್ದೀರಿ',
    destinationBadge: 'ಗಮ್ಯಸ್ಥಾನ',
    courtyardLabel: 'ತೆರೆದ ಅಂಗಳ',
    northLabel: 'ಉ',
    corridorLabels: {
      mainSouth: 'ಮುಖ್ಯ ದಕ್ಷಿಣ ಕಾರಿಡಾರ್',
      northWing: 'ಉತ್ತರ ತರಗತಿ ಮತ್ತು ಲ್ಯಾಬ್ ವಿಭಾಗ',
      westWing: 'ಪಶ್ಚಿಮ ತರಗತಿ ಮತ್ತು ಸಭಾಂಗಣ ವಿಭಾಗ',
      eastWing: 'ಪೂರ್ವ ಕಚೇರಿ ಮತ್ತು ಸೌಲಭ್ಯ ವಿಭಾಗ',
      centralWalkway: 'ಮಧ್ಯದ ನಡಿಗೆ ಮಾರ್ಗ',
    },
    directionsTitle: 'ಹಂತ-ಹಂತದ ಮಾರ್ಗದರ್ಶನ',
    noRouteTitle: 'ಪ್ರಾರಂಭ ಮತ್ತು ಗಮ್ಯಸ್ಥಾನ ಆಯ್ಕೆಮಾಡಿ',
    noRouteSubtitle: 'ಕೊಠಡಿಯನ್ನು ಹುಡುಕಿ, QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ, ಅಥವಾ ನವಿ AI ಅನ್ನು ಕೇಳಿ.',
    sameLocationMsg: 'ನೀವು ಈಗಾಗಲೇ ನಿಮ್ಮ ಗಮ್ಯಸ್ಥಾನದಲ್ಲಿದ್ದೀರಿ!',
    totalDistance: 'ಒಟ್ಟು ದೂರ',
    estimatedTime: 'ಅಂದಾಜು ಸಮಯ',
    metersUnit: 'ಮೀ',
    secondsUnit: 'ಸೆಕೆಂಡ್',
    minutesUnit: 'ನಿಮಿಷ',
    startNavBtn: 'ನ್ಯಾವಿಗೇಷನ್ ಪ್ರಾರಂಭಿಸಿ',
    stopNavBtn: 'ನ್ಯಾವಿಗೇಷನ್ ನಿಲ್ಲಿಸಿ',
    navRunningLabel: 'ಲೈವ್ ನ್ಯಾವಿಗೇಷನ್ ಚಾಲನೆಯಲ್ಲಿದೆ',
    navArrivedLabel: 'ಗಮ್ಯಸ್ಥಾನವನ್ನು ತಲುಪಿದ್ದೀರಿ!',
    speakDirectionsBtn: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಪ್ರಾರಂಭಿಸಿ',
    stopSpeakingBtn: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ನಿಲ್ಲಿಸಿ',
    ttsNotSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿಲ್ಲ.',
    stepStart: (place) => `${place} ಇಂದ ಪ್ರಾರಂಭಿಸಿ`,
    stepGoStraight: (dist, corridor) => `${corridor} ಮೂಲಕ ನೇರವಾಗಿ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepTurnLeft: (dist, corridor) => `ಎಡಕ್ಕೆ ತಿರುಗಿ ${corridor} ಮೂಲಕ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepTurnRight: (dist, corridor) => `ಬಲಕ್ಕೆ ತಿರುಗಿ ${corridor} ಮೂಲಕ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepTurnAround: (dist, corridor) => `ಹಿಂದಕ್ಕೆ ತಿರುಗಿ ${corridor} ಮೂಲಕ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepArrive: (place) => `ನೀವು ${place} ತಲುಪಿದ್ದೀರಿ`,
    naviName: 'ನವಿ (Navi)',
    naviRole: 'ಮಾತನಾಡುವ AI ಮಾರ್ಗದರ್ಶಿ',
    naviGreeting: 'ನಮಸ್ಕಾರ! ನಾನು ನವಿ. "Where is library?" ಅಥವಾ "ಕ್ಯಾಂಟೀನ್ ಎಲ್ಲಿ?" ಎಂದು ಕೇಳಿ!',
    naviChatPlaceholder: '"ಗ್ರಂಥಾಲಯ ಎಲ್ಲಿ?" ಅಥವಾ "Room 301" ಎಂದು ಟೈಪ್ ಮಾಡಿ...',
    naviSendBtn: 'ಕಳುಹಿಸಿ',
    naviTestVoiceBtn: 'ಧ್ವನಿ ಪರೀಕ್ಷಿಸಿ',
    naviTestVoiceMessage: 'ನಮಸ್ಕಾರ! ನಾನು ನವಿ, ಗ್ರಂಥಾಲಯ ಅಥವಾ ಕ್ಯಾಂಟೀನ್ ಎಲ್ಲಿ ಎಂದು ನನ್ನನ್ನು ಕೇಳಿ.',
    naviUnknownReply: 'ಕ್ಷಮಿಸಿ, ಗ್ರಂಥಾಲಯ, ಕ್ಯಾಂಟೀನ್, ಅಥವಾ ಕೊಠಡಿ 301 ಎಂದು ಪ್ರಯತ್ನಿಸಿ.',
    naviListeningLabel: 'ಕೇಳುತ್ತಿದೆ... ಈಗ ಮಾತನಾಡಿ',
    naviSpeakingLabel: 'ನವಿ ಮಾತನಾಡುತ್ತಿದೆ...',
    naviAutoListenHint: 'ನವಿ ಮಾತನಾಡಿದ ನಂತರ ಮೈಕ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕೇಳುತ್ತದೆ',
    naviMicTitle: 'ನವಿ ಜೊತೆ ಮಾತನಾಡಲು ಒತ್ತಿ',
    naviOpenChatLabel: 'ನವಿ AI ಜೊತೆ ಮಾತನಾಡಿ',
    naviTipQrDone: 'ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ ಸ್ಥಳ ದೃಢೀಕರಿಸಲಾಗಿದೆ! ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?',
    naviTipVoice: 'ಕೇಳುತ್ತಿದೆ! "Where is library?" ಎಂದು ಹೇಳಿ.',
    naviTipRoute: (dest, dist) => `${dest} ಗೆ ಅತಿ ಕಡಿಮೆ ಮಾರ್ಗ (${dist}ಮೀ) ನಕ್ಷೆಯಲ್ಲಿದೆ!`,
    naviTipSame: 'ನೀವು ಈಗಾಗಲೇ ಅದೇ ಸ್ಥಳದಲ್ಲಿದ್ದೀರಿ!',
    naviTipLanguage: 'ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ! ಯಾವುದೇ ಕೊಠಡಿಯ ಬಗ್ಗೆ ಕೇಳಿ.',
    legendStart: 'ನೀವು ಇಲ್ಲಿದ್ದೀರಿ',
    legendDest: 'ಗಮ್ಯಸ್ಥಾನ',
    legendPath: 'ಅತಿ ಕಡಿಮೆ ಮಾರ್ಗ',
  },
};
