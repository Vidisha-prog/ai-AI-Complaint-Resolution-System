import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogOut } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';

export const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="border-b border-border bg-surface sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-white">
            <ShieldAlert className="text-accent" />
            <span className="font-heading font-bold text-lg">ComplaintIQ</span>
          </Link>
          <div className="flex items-center gap-4">
            <LanguageSelector />
            {currentUser ? (
              <>
                <span className="text-sm font-medium">Hello, {currentUser.name}</span>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium hover:text-white transition-colors">Login</Link>
                <Link to="/admin/login" className="text-sm font-medium hover:text-white transition-colors">Admin Login</Link>
                <Link to="/register" className="px-4 py-2 text-sm font-medium bg-accent text-white hover:bg-accent/90 rounded-lg transition-colors">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
