import { useState, useEffect } from 'react';
import { trackComplaint } from '../utils/api';
import { socket } from '../utils/socket';
import { Search, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Badge } from './Badge';

export const TrackStatus = ({ initialId = '' }) => {
  const [id, setId] = useState(initialId);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialId) {
      handleTrack();
    }
  }, [initialId]);

  const handleTrack = async (e) => {
    if (e) e.preventDefault();
    if (!id.trim()) return;
    
    setLoading(true);
    setError('');
    try {
      const data = await trackComplaint(id.trim());
      setComplaint(data);
    } catch (err) {
      setError('Complaint ID not found. Please check and try again.');
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleUpdate = (update) => {
      if (complaint && update.id === complaint.id) {
        setComplaint(prev => ({ ...prev, status: update.status }));
      }
    };

    socket.on('status_updated', handleUpdate);
    return () => socket.off('status_updated', handleUpdate);
  }, [complaint]);

  const steps = [
    { label: 'Pending', icon: Clock, color: 'bg-muted' },
    { label: 'In Progress', icon: AlertCircle, color: 'bg-warning' },
    { label: 'Resolved', icon: CheckCircle2, color: 'bg-success' }
  ];

  const currentStep = steps.findIndex(s => s.label === complaint?.status);

  return (
    <div className="w-full max-w-2xl mx-auto bg-surface border border-border rounded-2xl p-8 shadow-xl">
      <h2 className="text-2xl font-heading font-bold text-white mb-6 flex items-center gap-3">
        <Search className="text-accent" /> {initialId ? 'Complaint Progress' : 'Track Your Complaint'}
      </h2>
      
      {!initialId && (
        <form onSubmit={handleTrack} className="flex gap-2 mb-8">
          <input
            type="text"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="Enter Complaint ID (e.g. CIQ-001)"
            className="flex-1 bg-surface2 border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : 'Track'}
          </button>
        </form>
      )}

      {error && <div className="p-4 bg-danger/10 border border-danger/20 text-danger rounded-xl mb-6">{error}</div>}

      {complaint && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-sm text-muted mb-1">Status for ID: <span className="text-white font-mono">{complaint.id}</span></p>
              <h3 className="text-lg font-semibold text-white">{complaint.category}</h3>
            </div>
            <Badge status={complaint.status} />
          </div>

          <div className="relative pt-8 pb-4">
            <div className="absolute top-0 left-0 w-full h-1 bg-border rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-1000" 
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>
            
            <div className="flex justify-between relative mt-[-6px]">
              {steps.map((step, i) => {
                const Icon = step.icon;
                const isCompleted = i <= currentStep;
                return (
                  <div key={step.label} className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${
                      isCompleted ? 'bg-accent text-white scale-110 shadow-lg shadow-accent/20' : 'bg-surface2 text-muted'
                    }`}>
                      <Icon size={16} />
                    </div>
                    <span className={`text-xs mt-3 font-medium transition-colors ${isCompleted ? 'text-white' : 'text-muted'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="mt-8 p-4 bg-surface2/50 rounded-xl border border-border/50">
            <p className="text-sm text-muted italic">" {complaint.text} "</p>
            <p className="text-xs text-muted mt-3">Submitted on: {complaint.date}</p>
          </div>
        </div>
      )}
    </div>
  );
};
