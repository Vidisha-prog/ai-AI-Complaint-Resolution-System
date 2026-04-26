import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { StatCard } from '../components/StatCard';
import { ComplaintForm } from '../components/ComplaintForm';
import { ComplaintTable } from '../components/ComplaintTable';
import { TrackStatus } from '../components/TrackStatus';
import { getComplaints } from '../utils/api';
import { socket } from '../utils/socket';
import { useAuth } from '../context/AuthContext';
import { FileText, Clock, PlayCircle, CheckCircle, ArrowLeft } from 'lucide-react';

export const UserDashboard = () => {
  const { currentUser } = useAuth();
  const [complaints, setLocalComplaints] = useState([]);
  const [trackingId, setTrackingId] = useState(null);

  const fetchUserComplaints = async () => {
    const data = await getComplaints(currentUser.email, false);
    setLocalComplaints(data);
  };

  useEffect(() => {
    fetchUserComplaints();

    socket.on('status_updated', (update) => {
      setLocalComplaints(prev => prev.map(c => 
        c.id === update.id ? { ...c, status: update.status } : c
      ));
    });

    return () => socket.off('status_updated');
  }, [currentUser.email]);

  const handleNewComplaint = () => {
    fetchUserComplaints();
  };

  const handleTrack = (id) => {
    setTrackingId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pending = complaints.filter(c => c.status === 'Pending').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 mt-4 animate-in fade-in duration-500">
        
        {trackingId ? (
          <div className="space-y-6">
            <button 
              onClick={() => setTrackingId(null)}
              className="flex items-center gap-2 text-muted hover:text-white transition-colors"
            >
              <ArrowLeft size={18} /> Back to Dashboard
            </button>
            <TrackStatus initialId={trackingId} />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard label="Total Submitted" value={complaints.length} color="#6c63ff" icon={FileText} />
              <StatCard label="Pending" value={pending} color="#ffd166" icon={Clock} />
              <StatCard label="In Progress" value={inProgress} color="#6c63ff" icon={PlayCircle} />
              <StatCard label="Resolved" value={resolved} color="#00e5a0" icon={CheckCircle} />
            </div>

            {/* Quick Track Section */}
            <div className="max-w-2xl">
               <h2 className="text-xl font-heading font-semibold text-white mb-4">Quick Track Status</h2>
               <TrackStatus />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <ComplaintForm onSubmitSuccess={handleNewComplaint} />
              </div>
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-xl font-heading font-semibold text-white">Your Complaints</h2>
                <ComplaintTable complaints={complaints} isAdmin={false} onTrack={handleTrack} />
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
};
