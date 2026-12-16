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
  naviTipQrDone: string;
  naviTipVoice: string;
  naviTipRoute: (dest: string, dist: number) => string;
  naviTipSame: string;
  naviTipLanguage: string;
  naviRandomTips: string[];
  naviNextTip: string;
  legendStart: string;
  legendDest: string;
  legendPath: string;
  langToggleLabel: string;
}

export const translations: Record<Language, TranslationStrings> = {
  en: {
    appTitle: 'Smart Indoor Navigation',
    appSubtitle: 'CSE Block • Ground Floor',
    buildingBadge: 'GPS-Free Campus Wayfinder',
    scanQrBtn: '📷 Scan QR at Entrance',
    scanningTitle: 'Scanning Entrance QR Code...',
    scanningSubtitle: 'Calibrating indoor position via CSE Block checkpoint',
    qrSuccessToast: 'You are at Entrance',
    startLabel: 'Start Location',
    destLabel: 'Destination',
    selectStartPlaceholder: 'Choose starting room...',
    selectDestPlaceholder: 'Where do you want to go?',
    searchPlaceholder: 'Search room (e.g., Lab 1, Library)...',
    voiceBtnTitle: 'Voice Search (say "Take me to Lab 1")',
    voiceListening: 'Listening... Say "Take me to Lab 1"',
    voiceNotSupported: 'Voice recognition is not supported in this browser. Try Chrome or Edge!',
    voiceNoMatch: 'Could not match a room from voice input. Try saying "Lab 1" or "Library".',
    voiceHeard: 'Heard',
    swapBtn: 'Swap Start / Destination',
    resetBtn: 'Reset',
    quickRoomsLabel: 'All 10 Ground Floor Rooms',
    youAreHere: 'You are here',
    destinationBadge: 'Destination',
    courtyardLabel: 'Open Courtyard',
    northLabel: 'N',
    corridorLabels: {
      mainSouth: 'Main South Corridor',
      northWing: 'North Lab Corridor',
      westWing: 'West Classroom Wing',
      eastWing: 'East Faculty & Amenity Wing',
      centralWalkway: 'Central Atrium Walkway',
    },
    directionsTitle: 'Step-by-Step Directions',
    noRouteTitle: 'Select Start & Destination',
    noRouteSubtitle: 'Scan the Entrance QR or pick two rooms to compute the shortest corridor path.',
    sameLocationMsg: 'You are already at your destination!',
    totalDistance: 'Total Distance',
    estimatedTime: 'Est. Walk Time',
    metersUnit: 'm',
    secondsUnit: 'sec',
    minutesUnit: 'min',
    speakDirectionsBtn: '🔊 Speak Directions',
    stopSpeakingBtn: '⏹️ Stop Voice',
    ttsNotSupported: 'Text-to-Speech is not supported in this browser.',
    stepStart: (place) => `Start at ${place}`,
    stepGoStraight: (dist, corridor) => `Go straight ${dist}m along ${corridor}`,
    stepTurnLeft: (dist, corridor) => `Turn left and walk ${dist}m along ${corridor}`,
    stepTurnRight: (dist, corridor) => `Turn right and walk ${dist}m along ${corridor}`,
    stepTurnAround: (dist, corridor) => `Turn around and walk ${dist}m along ${corridor}`,
    stepArrive: (place) => `You have reached ${place}`,
    naviName: 'Navi',
    naviRole: 'CSE Campus Guide',
    naviGreeting: 'Hello! Where do you want to go?',
    naviTipQrDone: 'Awesome! Position locked at Entrance. Now search or tap any room!',
    naviTipVoice: 'Listening! Try saying "Take me to Lab 1" or "Library".',
    naviTipRoute: (dest, dist) => `Shortest path to ${dest} is ${dist}m via Dijkstra! Follow the animated blue line.`,
    naviTipSame: 'Haha, you are already standing right there!',
    naviTipLanguage: 'Switched to English! Tap any room on the map to navigate.',
    naviRandomTips: [
      'Tip: Click "Scan QR at Entrance" to set your starting point instantly!',
      'Tip: Tap any colorful room directly on the 2D map to set it as your destination.',
      'Tip: Need hands-free help? Tap the Mic and say "Take me to Canteen"!',
      'Fun fact: Our shortest path uses Dijkstra’s Graph Algorithm across 23 corridor nodes!',
    ],
    naviNextTip: 'Next tip',
    legendStart: 'You are here',
    legendDest: 'Destination',
    legendPath: 'Shortest Path',
    langToggleLabel: 'ಕನ್ನಡ',
  },
  kn: {
    appTitle: 'ಸ್ಮಾರ್ಟ್ ಒಳಾಂಗಣ ಮಾರ್ಗದರ್ಶಿ',
    appSubtitle: 'ಸಿಎಸ್‌ಇ ಬ್ಲಾಕ್ • ನೆಲ ಮಹಡಿ',
    buildingBadge: 'ಜಿಪಿಎಸ್-ರಹಿತ ಕ್ಯಾಂಪಸ್ ನ್ಯಾವಿಗೇಷನ್',
    scanQrBtn: '📷 ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    scanningTitle: 'ಪ್ರವೇಶದ್ವಾರದ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದೆ...',
    scanningSubtitle: 'ಸಿಎಸ್‌ಇ ಬ್ಲಾಕ್ ನೆಲ ಮಹಡಿಯ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಲಾಗುತ್ತಿದೆ',
    qrSuccessToast: 'ನೀವು ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿದ್ದೀರಿ',
    startLabel: 'ಪ್ರಾರಂಭದ ಸ್ಥಳ',
    destLabel: 'ಗಮ್ಯಸ್ಥಾನ',
    selectStartPlaceholder: 'ಪ್ರಾರಂಭದ ಕೊಠಡಿ ಆಯ್ಕೆಮಾಡಿ...',
    selectDestPlaceholder: 'ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?',
    searchPlaceholder: 'ಕೊಠಡಿ ಹುಡುಕಿ (ಉದಾ: Lab 1, ಗ್ರಂಥಾಲಯ)...',
    voiceBtnTitle: 'ಧ್ವನಿ ಹುಡುಕಾಟ ("Take me to Lab 1" ಎಂದು ಹೇಳಿ)',
    voiceListening: 'ಕೇಳುತ್ತಿದೆ... "Lab 1" ಅಥವಾ "Library" ಎಂದು ಹೇಳಿ',
    voiceNotSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. Chrome ಬಳಸಿ!',
    voiceNoMatch: 'ಧ್ವನಿಯಿಂದ ಕೊಠಡಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. "Lab 1" ಅಥವಾ "Canteen" ಎಂದು ಪ್ರಯತ್ನಿಸಿ.',
    voiceHeard: 'ಕೇಳಿಸಿದ್ದು',
    swapBtn: 'ಪ್ರಾರಂಭ / ಗಮ್ಯಸ್ಥಾನ ಬದಲಿಸಿ',
    resetBtn: 'ಮರುಹೊಂದಿಸಿ',
    quickRoomsLabel: 'ನೆಲ ಮಹಡಿಯ ಎಲ್ಲಾ 10 ಕೊಠಡಿಗಳು',
    youAreHere: 'ನೀವು ಇಲ್ಲಿದ್ದೀರಿ',
    destinationBadge: 'ಗಮ್ಯಸ್ಥಾನ',
    courtyardLabel: 'ತೆರೆದ ಅಂಗಳ',
    northLabel: 'ಉ',
    corridorLabels: {
      mainSouth: 'ಮುಖ್ಯ ದಕ್ಷಿಣ ಕಾರಿಡಾರ್',
      northWing: 'ಉತ್ತರ ಲ್ಯಾಬ್ ಕಾರಿಡಾರ್',
      westWing: 'ಪಶ್ಚಿಮ ತರಗತಿ ವಿಭಾಗ',
      eastWing: 'ಪೂರ್ವ ಸಿಬ್ಬಂದಿ ಮತ್ತು ಸೌಲಭ್ಯ ವಿಭಾಗ',
      centralWalkway: 'ಮಧ್ಯದ ನಡಿಗೆ ಮಾರ್ಗ',
    },
    directionsTitle: 'ಹಂತ-ಹಂತದ ಮಾರ್ಗದರ್ಶನ',
    noRouteTitle: 'ಪ್ರಾರಂಭ ಮತ್ತು ಗಮ್ಯಸ್ಥಾನ ಆಯ್ಕೆಮಾಡಿ',
    noRouteSubtitle: 'QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ಕನಿಷ್ಠ ದೂರದ ಮಾರ್ಗವನ್ನು ಪಡೆಯಲು ಎರಡು ಕೊಠಡಿಗಳನ್ನು ಆರಿಸಿ.',
    sameLocationMsg: 'ನೀವು ಈಗಾಗಲೇ ನಿಮ್ಮ ಗಮ್ಯಸ್ಥಾನದಲ್ಲಿದ್ದೀರಿ!',
    totalDistance: 'ಒಟ್ಟು ದೂರ',
    estimatedTime: 'ಅಂದಾಜು ಸಮಯ',
    metersUnit: 'ಮೀ',
    secondsUnit: 'ಸೆಕೆಂಡ್',
    minutesUnit: 'ನಿಮಿಷ',
    speakDirectionsBtn: '🔊 ಮಾರ್ಗದರ್ಶನ ಕೇಳಿ',
    stopSpeakingBtn: '⏹️ ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    ttsNotSupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿಲ್ಲ.',
    stepStart: (place) => `${place} ಇಂದ ಪ್ರಾರಂಭಿಸಿ`,
    stepGoStraight: (dist, corridor) => `${corridor} ಮೂಲಕ ನೇರವಾಗಿ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepTurnLeft: (dist, corridor) => `ಎಡಕ್ಕೆ ತಿರುಗಿ ${corridor} ಮೂಲಕ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepTurnRight: (dist, corridor) => `ಬಲಕ್ಕೆ ತಿರುಗಿ ${corridor} ಮೂಲಕ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepTurnAround: (dist, corridor) => `ಹಿಂದಕ್ಕೆ ತಿರುಗಿ ${corridor} ಮೂಲಕ ${dist}ಮೀ ನಡೆಯಿರಿ`,
    stepArrive: (place) => `ನೀವು ${place} ತಲುಪಿದ್ದೀರಿ`,
    naviName: 'ನವಿ (Navi)',
    naviRole: 'ಸಿಎಸ್‌ಇ ಕ್ಯಾಂಪಸ್ ಮಾರ್ಗದರ್ಶಿ',
    naviGreeting: 'ನಮಸ್ಕಾರ! ನೀವು ಎಲ್ಲಿಗೆ ಹೋಗಲು ಬಯಸುತ್ತೀರಿ?',
    naviTipQrDone: 'ಅದ್ಭುತ! ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ ಸ್ಥಳ ದೃಢೀಕರಿಸಲಾಗಿದೆ. ಈಗ ಕೊಠಡಿಯನ್ನು ಆರಿಸಿ!',
    naviTipVoice: 'ಕೇಳುತ್ತಿದ್ದೇನೆ! "Take me to Lab 1" ಎಂದು ಹೇಳಿ.',
    naviTipRoute: (dest, dist) => `${dest} ಗೆ ಅತಿ ಕಡಿಮೆ ದೂರ ${dist}ಮೀ! ನೀಲಿ ಅನಿಮೇಟೆಡ್ ಗೆರೆಯನ್ನು ಅನುಸರಿಸಿ.`,
    naviTipSame: 'ಹಹ್ಹಾ, ನೀವು ಈಗಾಗಲೇ ಅದೇ ಸ್ಥಳದಲ್ಲಿದ್ದೀರಿ!',
    naviTipLanguage: 'ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ! ಮಾರ್ಗಕ್ಕಾಗಿ ನಕ್ಷೆಯ ಮೇಲೆ ಕೊಠಡಿಯನ್ನು ಒತ್ತಿ.',
    naviRandomTips: [
      'ಸಲಹೆ: ಪ್ರಾರಂಭದ ಸ್ಥಳವನ್ನು ತಕ್ಷಣ ಹೊಂದಿಸಲು "QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ" ಒತ್ತಿ!',
      'ಸಲಹೆ: ಗಮ್ಯಸ್ಥಾನವನ್ನು ಆಯ್ಕೆ ಮಾಡಲು 2D ನಕ್ಷೆಯ ಮೇಲಿನ ಬಣ್ಣದ ಕೊಠಡಿಯನ್ನು ಒತ್ತಿ.',
      'ಸಲಹೆ: ಧ್ವನಿ ಹುಡುಕಾಟಕ್ಕಾಗಿ ಮೈಕ್ ಒತ್ತಿ ಮತ್ತು ಕೊಠಡಿಯ ಹೆಸರನ್ನು ಹೇಳಿ!',
      'ಮಾಹಿತಿ: ಅತಿ ಕಡಿಮೆ ದೂರದ ಮಾರ್ಗವನ್ನು ಕಂಡುಹಿಡಿಯಲು Dijkstra ಅಲ್ಗಾರಿದಮ್ ಬಳಸಲಾಗಿದೆ!',
    ],
    naviNextTip: 'ಮುಂದಿನ ಸಲಹೆ',
    legendStart: 'ನೀವು ಇಲ್ಲಿದ್ದೀರಿ',
    legendDest: 'ಗಮ್ಯಸ್ಥಾನ',
    legendPath: 'ಅತಿ ಕಡಿಮೆ ಮಾರ್ಗ',
    langToggleLabel: 'English',
  },
};
