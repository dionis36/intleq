import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('access_token') || null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // A strict boolean derivation representing the authentication wall
  const isAuthenticated = !!token;

  // Synchronization effect: Keeps state, localStorage, and the decoded User object perfectly aligned
  useEffect(() => {
    if (token) {
      localStorage.setItem('access_token', token);
      try {
        // Decode the JWT payload purely on the frontend without needing an extra API hit
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map((c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const decoded = JSON.parse(jsonPayload);
        
        // Extract 'sub' (User ID) and 'role' from the standard JWT spec
        setUser({ id: decoded.sub, role: decoded.role });
      } catch (error) {
        console.error("JWT Decode failure. Purging session.");
        setToken(null);
        setUser(null);
        localStorage.removeItem('access_token');
      }
    } else {
      localStorage.removeItem('access_token');
      setUser(null);
    }
    setIsLoading(false);
  }, [token]);

  // Login hits the OAuth2 standard form-urlencoded FastAPI endpoint
  const login = async (email, password) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await apiClient.post('/api/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    
    setToken(response.data.access_token);
    return response.data;
  };

  // Register hits the standard JSON payload endpoint
  const register = async (email, password) => {
    const response = await apiClient.post('/api/auth/register', { email, password });
    setToken(response.data.access_token);
    return response.data;
  };

  const logout = () => {
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to ensure zero-friction access anywhere in the React tree
export const useAuth = () => useContext(AuthContext);
