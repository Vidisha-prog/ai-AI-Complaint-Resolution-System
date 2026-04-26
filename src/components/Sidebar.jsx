import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, List, BarChart3, Building2, Users, Settings, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();

  const links = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Complaints', path: '/admin/complaints', icon: List },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Departments', path: '/admin/departments', icon: Building2 },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-[#0a0a0f] border-r border-white/5 h-screen sticky top-0 flex flex-col z-40">
      {/* Brand Header */}
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-white shadow-lg shadow-accent/20">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="text-lg font-heading font-bold text-white leading-tight tracking-tight">
              AdminIQ
            </h2>
            <p className="text-[10px] text-accent uppercase tracking-widest font-bold">Control Center</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          const Icon = link.icon;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive 
                  ? 'bg-accent text-white shadow-md shadow-accent/10' 
                  : 'text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-white' : 'text-muted group-hover:text-accent transition-colors'} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer / System Status */}
      <div className="p-4 border-t border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-white/5">
          <div className="relative">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping opacity-75"></div>
          </div>
          <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">System Live</span>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-danger hover:bg-danger/10 transition-all duration-200"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  );
};
