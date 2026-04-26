import { useState, useRef, useCallback } from 'react';
import { localAnalyzeClient } from '../utils/mlApi.js';

/**
 * useWhisper — Voice-to-text hook
 *
 * Strategy (most-reliable-first):
 *  1. Browser SpeechRecognition (Web Speech API) — PRIMARY, always works, zero latency
 *  2. Whisper API (server) — BONUS, tried in parallel, used only if it returns better text
 *  3. Local keyword classifier — fallback analysis if server is down
 *
 * This means voice input works even with no OpenAI key / no server.
 */
export const useWhisper = (language = 'en-US') => {
  const [isRecording, setIsRecording]           = useState(false);
  const [transcribing, setTranscribing]         = useState(false);
  const [realtimeTranscript, setRealtimeTranscript] = useState('');

  // refs — survive re-renders without causing them
  const mediaRecorder          = useRef(null);
  const audioChunks            = useRef([]);
  const activeStream           = useRef(null);
  const recognition            = useRef(null);
  const finalBrowserText       = useRef('');   // accumulated confirmed words
  const stopResolve            = useRef(null); // resolves the stopRecording promise

  // ─── helpers ─────────────────────────────────────────────────────────────

  const getSupportedMimeType = () => {
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'];
    for (const t of types) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) return t;
    }
    return '';
  };

  const cleanupStream = () => {
    if (activeStream.current) {
      activeStream.current.getTracks().forEach(t => t.stop());
      activeStream.current = null;
    }
  };

  const stopSpeechRecognition = () => {
    if (recognition.current) {
      try { recognition.current.stop(); } catch (_) {}
      recognition.current = null;
    }
  };

  // ─── analyse text (locally, no server needed) ────────────────────────────

  const analyzeLocally = (text) => localAnalyzeClient(text);

  // ─── try server Whisper (optional, best-effort) ──────────────────────────

  const tryWhisperServer = async (blob) => {
    try {
      const formData = new FormData();
      formData.append('audio', blob, 'recording.webm');
      formData.append('language', language.split('-')[0]);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000); // 8 s max

      const res = await fetch('http://localhost:5000/api/transcribe', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) return null;
      const data = await res.json();
      return data; // { text, analysis }
    } catch {
      return null; // server down / quota — silently ignored
    }
  };

  // ─── startRecording ───────────────────────────────────────────────────────

  const startRecording = useCallback(async () => {
    setRealtimeTranscript('');
    finalBrowserText.current = '';

    // 1. Request microphone
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        alert('Microphone access denied. Please allow it in your browser settings and try again.');
      } else {
        alert('Could not access microphone. Please check your hardware and browser settings.');
      }
      return false;
    }

    activeStream.current = stream;
    audioChunks.current  = [];
    setIsRecording(true);

    // 2. MediaRecorder (for optional Whisper upload)
    try {
      const mimeType = getSupportedMimeType();
      mediaRecorder.current = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunks.current.push(e.data);
      };
      mediaRecorder.current.start(200); // collect chunks every 200ms
    } catch (err) {
      console.warn('MediaRecorder unavailable — Whisper upload disabled:', err.message);
    }

    // 3. SpeechRecognition — PRIMARY transcription engine
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API not supported in this browser. Falling back to Whisper only.');
      return true;
    }

    try {
      const sr = new SpeechRecognition();
      sr.lang             = language;
      sr.continuous       = true;
      sr.interimResults   = true;
      sr.maxAlternatives  = 1;

      sr.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalBrowserText.current += (finalBrowserText.current ? ' ' : '') + t.trim();
          } else {
            interim += t;
          }
        }
        const display = (finalBrowserText.current + (interim ? ' ' + interim : '')).trim();
        setRealtimeTranscript(display);
      };

      sr.onerror = (event) => {
        // 'no-speech' is common and harmless — ignore it
        if (event.error !== 'no-speech') {
          console.warn('SpeechRecognition error:', event.error);
        }
      };

      // If browser SR ends on its own (e.g. timeout), restart it while still recording
      sr.onend = () => {
        if (recognition.current === sr && isRecording) {
          try { sr.start(); } catch (_) {}
        }
      };

      sr.start();
      recognition.current = sr;
    } catch (e) {
      console.warn('Failed to start SpeechRecognition:', e);
    }

    return true;
  }, [language]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── stopRecording ────────────────────────────────────────────────────────

  const stopRecording = useCallback(() => {
    return new Promise((resolve) => {
      if (!isRecording) { resolve(null); return; }

      setIsRecording(false);
      setTranscribing(true);
      stopSpeechRecognition();

      // Snapshot browser transcript NOW before any async work
      const browserTranscript = finalBrowserText.current.trim();

      const finish = async (audioBlob) => {
        try {
          let text     = browserTranscript;
          let analysis = text ? analyzeLocally(text) : null;

          // Try Whisper in parallel only if we have audio
          if (audioBlob && audioBlob.size > 1000) {
            const serverResult = await tryWhisperServer(audioBlob);
            if (serverResult?.text && serverResult.text.trim().length > text.length) {
              // Whisper gave a longer/better result — use it
              text     = serverResult.text.trim();
              analysis = serverResult.analysis || analyzeLocally(text);
            } else if (serverResult?.analysis && text) {
              // Whisper analysis (categories) is better even if browser text is fine
              analysis = serverResult.analysis;
            }
          }

          if (!text) {
            // Nothing captured at all
            resolve({ text: '', analysis: null });
            return;
          }

          resolve({ text, analysis: analysis || analyzeLocally(text) });
        } catch (err) {
          console.error('stopRecording finish error:', err);
          const fallbackText = browserTranscript;
          resolve(fallbackText
            ? { text: fallbackText, analysis: analyzeLocally(fallbackText) }
            : null
          );
        } finally {
          setTranscribing(false);
          setRealtimeTranscript('');
          cleanupStream();
        }
      };

      // Stop MediaRecorder and wait for final data
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.onstop = async () => {
          const mimeType = mediaRecorder.current?.mimeType || 'audio/webm';
          const blob = audioChunks.current.length
            ? new Blob(audioChunks.current, { type: mimeType })
            : null;
          await finish(blob);
        };
        mediaRecorder.current.stop();
      } else {
        // No MediaRecorder — just use browser transcript
        cleanupStream();
        finish(null);
      }
    });
  }, [isRecording]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    isRecording,
    transcribing,
    realtimeTranscript,
    startRecording,
    stopRecording,
  };
};
