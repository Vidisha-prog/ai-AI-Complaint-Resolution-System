import { useState, useEffect } from 'react';
import { testConnection } from '../../utils/mlApi';
import { Save, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

export const Settings = () => {
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    setUrl(localStorage.getItem('ngrok_url') || 'http://localhost:8000');
  }, []);

  const handleSave = () => {
    localStorage.setItem('ngrok_url', url);
    setStatus({ type: 'success', text: 'URL saved successfully' });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleTest = async () => {
    setTesting(true);
    setStatus(null);
    const isOk = await testConnection();
    if (isOk) {
       setStatus({ type: 'success', text: 'Connection successful!' });
    } else {
       setStatus({ type: 'error', text: 'Connection failed. Ensure API is running.' });
    }
    setTesting(false);
  };

  return (
    <div className="max-w-2xl space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-heading font-bold text-white mb-6">System Settings</h1>
      
      <div className="bg-surface border border-border rounded-xl p-8">
        <h2 className="text-lg font-semibold text-white mb-4">ML API Configuration</h2>
        <p className="text-sm text-muted mb-6">
          Set the ngrok URL pointing to your FastAPI Python backend. The app uses a fallback mechanism if the API is offline.
        </p>

        <div className="space-y-4 mb-6">
          <label className="block text-sm font-medium text-[#e8e8f0]">Ngrok URL</label>
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-surface2 border border-border rounded-lg p-3 text-white focus:outline-none focus:border-accent"
            placeholder="https://xyz.ngrok-free.app"
          />
        </div>

        {status && (
          <div className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${status.type === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-danger/10 text-danger border border-danger/20'}`}>
            {status.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            <span className="text-sm font-medium">{status.text}</span>
          </div>
        )}

        <div className="flex gap-4">
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-accent hover:bg-accent/90 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Save size={16} /> Save Changes
          </button>
          <button 
            onClick={handleTest}
            disabled={testing}
            className="px-6 py-2 bg-surface2 hover:bg-surface2/80 border border-border text-white font-medium rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={16} className={testing ? 'animate-spin' : ''} /> 
            Test Connection
          </button>
        </div>
      </div>
    </div>
  );
};
