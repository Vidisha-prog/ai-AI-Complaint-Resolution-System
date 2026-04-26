import { useState, useEffect } from 'react';
import { getUsers, getComplaints } from '../../utils/api';

export const Users = () => {
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersData, complaintsData] = await Promise.all([
          getUsers(),
          getComplaints(null, true)
        ]);
        setUsers(usersData);
        setComplaints(complaintsData);
      } catch (err) {
        console.error('Fetch users error:', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <h1 className="text-2xl font-heading font-bold text-white mb-6">Registered Users</h1>
      <div className="overflow-x-auto bg-surface border border-border rounded-xl">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-surface2 text-muted border-b border-border">
            <tr>
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Total Complaints</th>
              <th className="px-6 py-4 font-medium">Joined Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length === 0 ? (
              <tr><td colSpan="4" className="px-6 py-8 text-center text-muted">No users found</td></tr>
            ) : users.map(u => (
              <tr key={u.id} className="hover:bg-surface2/50 transition-colors">
                <td className="px-6 py-4 font-medium text-white">{u.name}</td>
                <td className="px-6 py-4 text-muted">{u.email}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-accent/20 text-accent rounded-full font-bold">
                    {complaints.filter(c => c.userId === u.email).length}
                  </span>
                </td>
                <td className="px-6 py-4 text-muted">{u.joinedDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
