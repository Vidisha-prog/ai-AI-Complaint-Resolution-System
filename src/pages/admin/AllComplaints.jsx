import { useState, useEffect, useMemo } from 'react';
import { ComplaintTable } from '../../components/ComplaintTable';
import { getComplaints, updateComplaintStatus } from '../../utils/api';
import { Search } from 'lucide-react';

export const AllComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      const data = await getComplaints(null, true);
      setComplaints(data);
    };
    fetchComplaints();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateComplaintStatus(id, status);
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const handleDelete = (id) => {
    if(window.confirm('Delete this complaint?')) {
      setComplaints(prev => prev.filter(c => c.id !== id));
    }
  };

  const filtered = useMemo(() => {
    return complaints.filter(c => {
      const matchSearch = c.text.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase());
      const matchPriority = priorityFilter ? c.priority === priorityFilter : true;
      const matchStatus = statusFilter ? c.status === statusFilter : true;
      const matchDept = deptFilter ? c.department === deptFilter : true;
      return matchSearch && matchPriority && matchStatus && matchDept;
    });
  }, [complaints, search, priorityFilter, statusFilter, deptFilter]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <h1 className="text-2xl font-heading font-bold text-white">All Complaints</h1>
        <div className="flex-1 max-w-md relative w-full">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
           <input 
             value={search} onChange={(e)=>setSearch(e.target.value)}
             placeholder="Search IDs, description..."
             className="w-full bg-surface border border-border pl-10 pr-4 py-2 rounded-lg text-white focus:outline-none focus:border-accent"
           />
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        <select value={priorityFilter} onChange={(e)=>setPriorityFilter(e.target.value)} className="bg-surface border border-border rounded-lg px-4 py-2 text-white focus:outline-none">
          <option value="">All Priorities</option>
          <option value="HIGH">HIGH</option>
          <option value="NORMAL">NORMAL</option>
        </select>
        <select value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)} className="bg-surface border border-border rounded-lg px-4 py-2 text-white focus:outline-none">
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select value={deptFilter} onChange={(e)=>setDeptFilter(e.target.value)} className="bg-surface border border-border rounded-lg px-4 py-2 text-white focus:outline-none">
          <option value="">All Departments</option>
          <option value="Water Department">Water Department</option>
          <option value="Electrical Department">Electrical Department</option>
          <option value="Sanitation Department">Sanitation Department</option>
        </select>
      </div>

      <ComplaintTable 
        complaints={filtered} 
        isAdmin={true} 
        onStatusUpdate={handleStatusUpdate}
        onDelete={handleDelete}
      />
    </div>
  );
};
