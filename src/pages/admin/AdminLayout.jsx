import { useEffect, useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { BellRing } from 'lucide-react';
import { Sidebar } from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { socket } from '../../utils/socket';
import { LanguageSelector } from '../../components/LanguageSelector';

export const AdminLayout = () => {
  const { currentUser, isAdmin } = useAuth();
  const [reminder, setReminder] = useState('');

  useEffect(() => {
    const onReminder = (payload) => {
      if (!payload?.message) return;
      setReminder(payload.message);
      setTimeout(() => setReminder(''), 8000);
    };

    socket.on('high_priority_reminder', onReminder);
    return () => socket.off('high_priority_reminder', onReminder);
  }, []);

  if (!currentUser) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-surface border-b border-border flex items-center px-8 justify-between shrink-0">
          <h1 className="text-lg font-heading font-semibold">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm">
              AD
            </div>
            <div>
              <p className="text-sm font-medium leading-none">Admin</p>
              <p className="text-xs text-muted mt-1">admin@complaintiq.com</p>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          {reminder && (
            <div className="mb-6 bg-danger/10 border border-danger/30 text-danger rounded-xl p-4 flex items-start gap-3">
              <BellRing size={18} className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium">{reminder}</p>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};
