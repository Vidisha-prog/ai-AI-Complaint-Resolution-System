/**
 * useLangDetect — real-time script/language detection hook
 * Uses Unicode character ranges to identify script with zero latency.
 * Returns a { code, label, flag, dir } object that updates as user types.
 */

const SCRIPTS = [
  {
    code: 'hi',
    label: 'Hindi',
    flag: '🇮🇳',
    dir: 'ltr',
    // Devanagari block U+0900–U+097F
    test: (text) => /[\u0900-\u097F]/.test(text),
  },
  {
    code: 'mr',
    label: 'Marathi',
    flag: '🇮🇳',
    dir: 'ltr',
    // Marathi also uses Devanagari; detect by ratio vs explicit word patterns
    test: (text) => /[\u0900-\u097F]/.test(text),
  },
  {
    code: 'ar',
    label: 'Arabic',
    flag: '🇦🇪',
    dir: 'rtl',
    // Arabic block U+0600–U+06FF
    test: (text) => /[\u0600-\u06FF]/.test(text),
  },
  {
    code: 'ta',
    label: 'Tamil',
    flag: '🇮🇳',
    dir: 'ltr',
    test: (text) => /[\u0B80-\u0BFF]/.test(text),
  },
  {
    code: 'te',
    label: 'Telugu',
    flag: '🇮🇳',
    dir: 'ltr',
    test: (text) => /[\u0C00-\u0C7F]/.test(text),
  },
  {
    code: 'kn',
    label: 'Kannada',
    flag: '🇮🇳',
    dir: 'ltr',
    test: (text) => /[\u0C80-\u0CFF]/.test(text),
  },
  {
    code: 'ml',
    label: 'Malayalam',
    flag: '🇮🇳',
    dir: 'ltr',
    test: (text) => /[\u0D00-\u0D7F]/.test(text),
  },
  {
    code: 'gu',
    label: 'Gujarati',
    flag: '🇮🇳',
    dir: 'ltr',
    test: (text) => /[\u0A80-\u0AFF]/.test(text),
  },
  {
    code: 'pa',
    label: 'Punjabi',
    flag: '🇮🇳',
    dir: 'ltr',
    test: (text) => /[\u0A00-\u0A7F]/.test(text),
  },
  {
    code: 'bn',
    label: 'Bengali',
    flag: '🇧🇩',
    dir: 'ltr',
    test: (text) => /[\u0980-\u09FF]/.test(text),
  },
  {
    code: 'zh',
    label: 'Chinese',
    flag: '🇨🇳',
    dir: 'ltr',
    test: (text) => /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(text),
  },
  {
    code: 'ja',
    label: 'Japanese',
    flag: '🇯🇵',
    dir: 'ltr',
    test: (text) => /[\u3040-\u309F\u30A0-\u30FF]/.test(text),
  },
  {
    code: 'ko',
    label: 'Korean',
    flag: '🇰🇷',
    dir: 'ltr',
    test: (text) => /[\uAC00-\uD7AF\u1100-\u11FF]/.test(text),
  },
  {
    code: 'ur',
    label: 'Urdu',
    flag: '🇵🇰',
    dir: 'rtl',
    // Urdu extended Arabic block
    test: (text) => /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text),
  },
  {
    code: 'en',
    label: 'English',
    flag: '🇬🇧',
    dir: 'ltr',
    test: () => true, // fallback
  },
];

/**
 * Detect the script/language of a string.
 * Returns the first matching entry from SCRIPTS (priority order matters).
 * Hindi/Marathi both use Devanagari — we label them as 'Hindi (Devanagari)'
 * since we can't distinguish without a full NLP model.
 */
export function detectLanguage(text) {
  if (!text || !text.trim()) {
    return { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr', isEnglish: true };
  }

  // Skip Devanagari ambiguity — treat as 'Hindi' (most common)
  for (const script of SCRIPTS) {
    if (script.code === 'mr') continue; // skip duplicate
    if (script.test(text)) {
      return { ...script, isEnglish: script.code === 'en' };
    }
  }

  return { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr', isEnglish: true };
}

import { useState, useEffect, useRef } from 'react';

/**
 * React hook — call with text string, returns detected language info.
 * Debounces detection to avoid thrashing on every keystroke.
 */
export function useLangDetect(text, debounceMs = 300) {
  const [detected, setDetected] = useState(() => detectLanguage(text));
  const timerRef = useRef(null);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setDetected(detectLanguage(text));
    }, debounceMs);
    return () => clearTimeout(timerRef.current);
  }, [text, debounceMs]);

  return detected;
}
