import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';

type User = {
  username: string;
  token: string;
};

type AuthContextType = {
  user: User | null;
  login: (username: string, token: string, redirectPath?: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  // Load token on app start (keeps user logged in after refresh)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Try to fetch the actual username from backend
      authService.getUsername()
        .then((res) => {
          const uname = typeof res.data === 'string' ? res.data : (res.data?.username || 'user');
          setUser({ username: uname, token });
        })
        .catch(() => {
          // fallback if request fails
          setUser({ username: 'user', token });
        });
    }
  }, []);

  const login = useCallback((username: string, token: string, redirectPath = '/dashboard') => {
    localStorage.setItem('token', token);
    setUser({ username, token });
    navigate(redirectPath);
  }, [navigate]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  }, [navigate]);

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
