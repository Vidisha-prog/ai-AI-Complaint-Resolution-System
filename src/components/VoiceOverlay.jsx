import React from 'react';
import { MicOff, Loader2 } from 'lucide-react';

export const VoiceOverlay = ({ isRecording, transcribing, transcript, onStop }) => {
  if (!isRecording && !transcribing) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-bg/80 backdrop-blur-md" />
      
      <div className="relative w-full max-w-lg glass rounded-3xl p-8 flex flex-col items-center gap-8 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="relative">
          <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center animate-pulse-slow">
            {transcribing ? (
              <Loader2 className="text-accent animate-spin" size={32} />
            ) : (
              <div className="flex items-end gap-1 h-8">
                <div className="sound-bar h-4" />
                <div className="sound-bar h-8" />
                <div className="sound-bar h-6" />
                <div className="sound-bar h-10" />
                <div className="sound-bar h-5" />
              </div>
            )}
          </div>
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-2xl font-heading font-bold text-white">
            {transcribing ? 'Processing...' : 'Listening...'}
          </h3>
          <p className="text-muted text-sm px-4 italic">
            "{transcript || 'Start speaking, I am listening...'}"
          </p>
        </div>

        {!transcribing && (
          <button
            onClick={onStop}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-full font-medium transition-all transform hover:scale-105 active:scale-95"
          >
            <MicOff size={18} />
            Stop Recording
          </button>
        )}
      </div>
    </div>
  );
};
