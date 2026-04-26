import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ChatBot } from './components/ChatBot';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { AdminLogin } from './pages/AdminLogin';
import { Register } from './pages/Register';
import { UserDashboard } from './pages/UserDashboard';
import { AdminLayout } from './pages/admin/AdminLayout';
import { Overview } from './pages/admin/Overview';
import { AllComplaints } from './pages/admin/AllComplaints';
import { Analytics } from './pages/admin/Analytics';
import { Departments } from './pages/admin/Departments';
import { Users } from './pages/admin/Users';
import { Settings } from './pages/admin/Settings';

const ProtectedRoute = ({ children }) => {
  const { currentUser, isAdmin } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return children;
};

const AdminProtectedRoute = ({ children }) => {
  const { currentUser, isAdmin } = useAuth();
  if (!currentUser) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

const GuestOnlyRoute = ({ children, adminOnly = false }) => {
  const { currentUser, isAdmin } = useAuth();
  if (!currentUser) return children;
  if (adminOnly && isAdmin) return <Navigate to="/admin" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={
        <GuestOnlyRoute>
          <Login />
        </GuestOnlyRoute>
      } />
      <Route path="/admin/login" element={
        <GuestOnlyRoute adminOnly>
          <AdminLogin />
        </GuestOnlyRoute>
      } />
      <Route path="/register" element={<Register />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <UserDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/admin" element={
        <AdminProtectedRoute>
          <AdminLayout />
        </AdminProtectedRoute>
      }>
        <Route index element={<Overview />} />
        <Route path="complaints" element={<AllComplaints />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="departments" element={<Departments />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
          <ChatBot />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
