import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, loginAdmin, registerUser, getSession, setSession } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setCurrentUser(session);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const user = await loginUser(email, password);
      setCurrentUser(user);
      setSession(user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Login failed' };
    }
  };

  const register = async (name, email, password) => {
    try {
      const user = await registerUser(name, email, password);
      setCurrentUser(user);
      setSession(user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Registration failed' };
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const admin = await loginAdmin(email, password);
      setCurrentUser(admin);
      setSession(admin);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || 'Admin login failed' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setSession(null);
  };

  const value = {
    currentUser,
    login,
    adminLogin,
    register,
    logout,
    isAdmin: currentUser?.isAdmin || false
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
