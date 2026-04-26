import { Badge } from './Badge';
import { Trash2, CheckCircle, Clock, Activity } from 'lucide-react';

export const ComplaintTable = ({ complaints, isAdmin, onStatusUpdate, onDelete, onTrack }) => {
  if (!complaints || complaints.length === 0) {
    return (
      <div className="p-8 text-center bg-surface border border-border rounded-xl">
        <p className="text-muted">No complaints found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-surface border border-border rounded-xl">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="bg-surface2 text-muted border-b border-border">
          <tr>
            <th className="px-4 py-3 font-medium">ID</th>
            <th className="px-4 py-3 font-medium min-w-[200px]">Complaint</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Department</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {complaints.map((c) => (
            <tr key={c.id} className="hover:bg-surface2/50 transition-colors">
              <td className="px-4 py-3">{c.id}</td>
              <td className="px-4 py-3 truncate max-w-[250px]" title={c.text}>{c.text}</td>
              <td className="px-4 py-3"><Badge type="category" value={c.category} /></td>
              <td className="px-4 py-3"><Badge type="priority" value={c.priority} /></td>
              <td className="px-4 py-3">{c.department}</td>
              <td className="px-4 py-3"><Badge type="status" value={c.status} /></td>
              <td className="px-4 py-3 text-muted">{c.date}</td>
              <td className="px-4 py-3 flex items-center justify-end gap-2">
                <button 
                  onClick={() => onTrack && onTrack(c.id)}
                  className="p-1.5 text-muted hover:bg-surface2 rounded-lg transition-colors"
                  title="Track Progress"
                ><Activity size={16} /></button>
                
                {isAdmin && (
                  <>
                    <button 
                      onClick={() => onStatusUpdate(c.id, 'In Progress')}
                      className="p-1.5 text-accent hover:bg-accent/10 rounded-lg transition-colors"
                      title="Mark In Progress"
                    ><Clock size={16} /></button>
                    <button 
                      onClick={() => onStatusUpdate(c.id, 'Resolved')}
                      className="p-1.5 text-success hover:bg-success/10 rounded-lg transition-colors"
                      title="Mark Resolved"
                    ><CheckCircle size={16} /></button>
                    <button 
                      onClick={() => onDelete(c.id)}
                      className="p-1.5 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                      title="Delete"
                    ><Trash2 size={16} /></button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
