import { useState, useEffect } from 'react';
import { getComplaints } from '../../utils/storage';
import { Droplets, Zap, Trash } from 'lucide-react';

export const Departments = () => {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    setComplaints(getComplaints());
  }, []);

  const depts = [
    { name: 'Water Department', icon: Droplets, color: 'text-[#3b82f6]', bg: 'bg-[#3b82f6]/10' },
    { name: 'Electrical Department', icon: Zap, color: 'text-warning', bg: 'bg-warning/10' },
    { name: 'Sanitation Department', icon: Trash, color: 'text-success', bg: 'bg-success/10' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-heading font-bold text-white mb-6">Department Status</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {depts.map(d => {
          const deptComplaints = complaints.filter(c => c.department === d.name);
          const total = deptComplaints.length;
          const pending = deptComplaints.filter(c => c.status === 'Pending').length;
          const resolved = deptComplaints.filter(c => c.status === 'Resolved').length;

          return (
            <div key={d.name} className="bg-surface border border-border rounded-xl p-6 hover:border-accent/50 transition-colors">
              <div className="flex items-center gap-4 mb-6">
                <div className={`p-4 rounded-xl ${d.bg} ${d.color}`}>
                   <d.icon size={28} />
                </div>
                <h2 className="text-lg font-bold text-white">{d.name}</h2>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Total Issues</span>
                  <span className="font-bold text-white">{total}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Pending Repair</span>
                  <span className="font-bold text-warning">{pending}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted">Successfully Resolved</span>
                  <span className="font-bold text-success">{resolved}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
