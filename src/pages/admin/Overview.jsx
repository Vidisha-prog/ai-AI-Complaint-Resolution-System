import { useState, useEffect } from 'react';
import { AdminStatCard } from '../../components/AdminStatCard';
import { ComplaintTable } from '../../components/ComplaintTable';
import { DeptChart } from '../../components/DeptChart';
import { getComplaints, updateComplaintStatus } from '../../utils/api';
import { socket } from '../../utils/socket';
import { FileText, AlertCircle, Clock, CheckCircle, Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Overview = () => {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      setIsLoading(true);
      const data = await getComplaints(null, true);
      setComplaints(data);
      setIsLoading(false);
    };
    fetchComplaints();

    socket.on('new_complaint', (newComplaint) => {
      setComplaints(prev => [newComplaint, ...prev]);
    });

    return () => socket.off('new_complaint');
  }, []);

  const total = complaints.length;
  const highPriority = complaints.filter(c => c.priority === 'HIGH' || c.priority === 'URGENT').length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const resolved = complaints.filter(c => (c.status === 'Resolved' || c.status === 'Closed')).length;

  const recentHigh = complaints.filter(c => c.priority === 'HIGH' || c.priority === 'URGENT').slice(0, 5);

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateComplaintStatus(id, status);
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const handleDelete = (id) => {
    setComplaints(prev => prev.filter(c => c.id !== id));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Activity className="text-accent animate-spin" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white tracking-tight">System Overview</h1>
          <p className="text-muted mt-1 text-sm font-medium">Real-time snapshots of all public grievances</p>
        </div>
        <div className="text-xs font-mono text-muted bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
          LAST REFRESH: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Premium Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AdminStatCard 
          label="Total Reports" 
          value={total} 
          color="#8b5cf6" 
          icon={FileText} 
          trend="up" 
          trendValue="12% vs last week"
        />
        <AdminStatCard 
          label="Critical Failures" 
          value={highPriority} 
          color="#ef4444" 
          icon={AlertCircle} 
          trend={highPriority > 2 ? 'up' : 'down'} 
          trendValue={highPriority > 2 ? "High Load" : "Improving"}
        />
        <AdminStatCard 
          label="Awaiting Action" 
          value={pending} 
          color="#f59e0b" 
          icon={Clock} 
        />
        <AdminStatCard 
          label="Resolved Cases" 
          value={resolved} 
          color="#10b981" 
          icon={CheckCircle} 
          trend="up" 
          trendValue="84% efficiency"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent High Priority List */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-heading font-semibold text-white flex items-center gap-2">
              <AlertCircle className="text-danger" size={20} />
              Recent High Priority Issues
            </h2>
            <Link to="/admin/complaints" className="text-accent hover:underline text-xs flex items-center gap-1 font-medium">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="bg-surface/50 border border-white/5 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm">
            <ComplaintTable 
              complaints={recentHigh} 
              isAdmin={true} 
              onStatusUpdate={handleStatusUpdate}
              onDelete={handleDelete}
            />
          </div>
        </div>

        {/* Analytics Summary */}
        <div className="space-y-6">
          <h2 className="text-xl font-heading font-semibold text-white">Department Pulse</h2>
          <div className="bg-surface border border-border rounded-2xl p-6 shadow-lg">
            <DeptChart complaints={complaints} />
          </div>
          
          <div className="bg-gradient-to-br from-accent/10 to-transparent border border-accent/20 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity size={16} className="text-accent" />
              Efficiency Target
            </h3>
            <div className="flex items-end justify-between mb-2">
              <span className="text-2xl font-bold text-white">{Math.round((resolved / (total || 1)) * 100)}%</span>
              <span className="text-xs text-muted mb-1">Goal: 95%</span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(124,107,255,0.5)]"
                style={{ width: `${(resolved / (total || 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
