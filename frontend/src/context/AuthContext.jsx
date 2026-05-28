import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  // Chargement initial depuis localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser  = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Logout forcé (ex: 401 global)
  useEffect(() => {
    const handleForceLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    };
    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, []);

  // ------------------------------------
  // Helpers internes
  // ------------------------------------
  const setSession = (jwtToken, userData) => {
    if (jwtToken) {
      localStorage.setItem('token', jwtToken);
      setToken(jwtToken);
    } else {
      localStorage.removeItem('token');
      setToken(null);
    }

    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } else {
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  // ------------------------------------
  // Login admin
  // ------------------------------------
  const loginAdmin = (userData, jwtToken) => {
    setSession(jwtToken, userData);
  };

  // ------------------------------------
  // Login employé
  // userData doit contenir isFirstLogin
  // ------------------------------------
  const loginEmployee = (userData, jwtToken) => {
    setSession(jwtToken, userData);
  };

  // ------------------------------------
  // Mise à jour après changement de mot de passe
  // ------------------------------------
  const completeFirstLogin = (newToken) => {
    if (!user) return;

    const updatedUser = {
      ...user,
      isFirstLogin: false,
    };

    setSession(newToken || token, updatedUser);
  };

  // ------------------------------------
  // Logout
  // ------------------------------------
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (_) {
      // ignorer
    } finally {
      setSession(null, null);
    }
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAdmin      : user?.role === 'admin',
        isEmployee   : user?.role === 'employee',
        isLoggedIn   : !!token,
        isFirstLogin : user?.isFirstLogin === true,
        loginAdmin,
        loginEmployee,
        logout,
        updateUser,
        completeFirstLogin, // 🔥 exposé au ChangePassword
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return context;
};