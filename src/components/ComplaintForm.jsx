import { useState } from 'react';
import { useML } from '../hooks/useML';
import { useAuth } from '../context/AuthContext';
import { saveComplaint } from '../utils/api';
import { AIResultBox } from './AIResultBox';
import { Mic, MicOff, Waves, Loader2, Building2 } from 'lucide-react';
import { useWhisper } from '../hooks/useWhisper';
import { VoiceOverlay } from './VoiceOverlay';
import { LangBadge } from './LangBadge';
import { useLangDetect } from '../hooks/useLangDetect';


export const ComplaintForm = ({ onSubmitSuccess }) => {
  const [text, setText] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [department, setDepartment] = useState('');
  const { analyze, loading } = useML();
  const { currentUser } = useAuth();
  const [aiResult, setAiResult] = useState(null);
  const [voiceError, setVoiceError] = useState('');
  const detectedLang = useLangDetect(text);
  // Pass detected language BCP-47 code so SpeechRecognition uses the right model
  const srLang = detectedLang.code !== 'en'
    ? `${detectedLang.code}-${detectedLang.flag === '🇮🇳' ? 'IN' : detectedLang.code.toUpperCase()}`
    : 'en-US';
  const { isRecording, transcribing, realtimeTranscript, startRecording, stopRecording } = useWhisper(srLang);
  const [isTranslating, setIsTranslating] = useState(false);

  const toggleRecording = async () => {
    setVoiceError('');
    if (isRecording) {
      const result = await stopRecording();
      if (result && result.text && result.text.trim()) {
        const newText = text ? `${text} ${result.text}` : result.text;
        setText(newText);
        if (result.analysis) {
          setAiResult(result.analysis);
        } else {
          handleAnalyze(newText);
        }
      } else {
        setVoiceError("Couldn't capture any speech. Make sure your microphone is working and speak clearly.");
      }
    } else {
      await startRecording();
    }
  };

  const handleAnalyze = async (textToAnalyze) => {
    if (!textToAnalyze) return;
    const result = await analyze(textToAnalyze);
    if (result) {
      setAiResult(result);
    }
  };

  const departments = [
    'Electrical Department',
    'Water Department',
    'Sanitation Department',
    'Maintenance Department',
    'Security Department',
    'IT Support'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text) return;

    setIsTranslating(true);
    let textToAnalyze = text;

    // Auto-translate if not English
    if (!detectedLang.isEnglish) {
      try {
        const tRes = await fetch('http://localhost:5000/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, sourceLang: detectedLang.label })
        });
        const tData = await tRes.json();
        if (tData.translated) {
          textToAnalyze = tData.translated;
        }
      } catch (err) {
        console.warn('Translation failed, proceeding with original text');
      }
    }
    setIsTranslating(false);

    const result = await analyze(textToAnalyze);
    if (result) {

      setAiResult(result);
      // Use manually selected department if provided, otherwise use AI suggestion
      const finalDept = department || result.Department;
      
      try {
        await saveComplaint({
          text,
          location,
          contact,
          category: result.Category,
          priority: result.Priority,
          department: finalDept,
          userId: currentUser?.email || 'guest'
        });
        
        if (onSubmitSuccess) onSubmitSuccess();
        setText('');
        setLocation('');
        setContact('');
        setDepartment('');
      } catch (err) {
        console.error('Submission failed:', err);
      }
    }
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h2 className="text-xl font-heading font-semibold text-white mb-6">Submit New Complaint</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-muted mb-1">Issue Category / Department (Optional)</label>
          <div className="relative">
            <Building2 className="absolute left-3 top-3.5 text-muted" size={18} />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-surface2 border border-border rounded-lg p-3 pl-10 text-white focus:outline-none focus:border-accent appearance-none"
            >
              <option value="">Let AI Decide (Recommended)</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <div className="absolute right-3 top-4 pointer-events-none text-muted">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
            </div>
          </div>
        </div>
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-muted">Complaint Description *</label>
            <button
              type="button"
              onClick={toggleRecording}
              className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full transition-all ${
                isRecording 
                  ? 'bg-red-500/10 text-red-500 border border-red-500/20 animate-pulse' 
                  : 'bg-accent/10 text-accent border border-accent/20 hover:bg-accent/20'
              }`}
            >
              {isRecording ? <MicOff size={14} /> : <Mic size={14} />}
              {isRecording ? 'Stop Recording' : 'Voice Input'}
            </button>
          </div>
          <div className="relative lang-container">
            <textarea
              required
              value={(isRecording || transcribing) && realtimeTranscript ? (text ? text + ' ' + realtimeTranscript : realtimeTranscript) : text}
              onChange={(e) => { setText(e.target.value); setVoiceError(''); }}
              disabled={transcribing}
              className={`w-full bg-surface2 border rounded-lg p-3 text-white focus:outline-none min-h-[120px] transition-colors ${
                isRecording ? 'border-red-500/50 focus:border-red-500' : 'border-border focus:border-accent'
              }`}
              placeholder={
                transcribing 
                  ? "Processing your voice..." 
                  : isRecording 
                    ? "🎙️ Listening… speak now" 
                    : "Describe your issue. You can also use the Voice button above..."
              }
            />
            <LangBadge text={text} />
            {transcribing && (
              <div className="absolute inset-0 bg-surface2/50 backdrop-blur-[1px] flex items-center justify-center rounded-lg">
                <div className="flex items-center gap-2 text-accent">
                  <Loader2 size={18} className="animate-spin" />
                  <span className="text-sm font-medium">Processing voice...</span>
                </div>
              </div>
            )}
          </div>
          {voiceError && (
            <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1.5">
              <MicOff size={12} /> {voiceError}
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-surface2 border border-border rounded-lg p-3 text-white focus:outline-none focus:border-accent"
              placeholder="e.g. Block A Room 204"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Contact Number</label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full bg-surface2 border border-border rounded-lg p-3 text-white focus:outline-none focus:border-accent"
              placeholder="10-digit mobile number"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || !text}
          className="w-full bg-accent hover:bg-accent/90 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
        >
          {(loading || isTranslating) ? <Loader2 size={18} className="animate-spin" /> : null}
          {isTranslating ? 'Translating...' : (loading ? 'Analyzing with AI...' : 'Analyze & Submit')}
        </button>

      </form>
      {aiResult && <AIResultBox result={aiResult} />}
      
      <VoiceOverlay 
        isRecording={isRecording}
        transcribing={transcribing}
        transcript={realtimeTranscript}
        onStop={toggleRecording}
      />
    </div>
  );
};
