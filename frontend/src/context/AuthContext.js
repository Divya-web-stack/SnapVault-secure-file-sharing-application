import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Enable credentials globally so HTTP-only cookies are sent with requests
axios.defaults.withCredentials = true;

export const AuthContext = createContext();
export const useAuth = () => React.useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    return token ? { token, userId: null } : null;
  });
  const [loading] = useState(false);

  const logout = async () => {
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/auth/logout`);
    } catch (e) {
      console.error('Logout request failed', e);
    }
    localStorage.removeItem('token');
    setUser(null);
  };

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        // If a request fails with 401 and hasn't been retried yet
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            // Request a new access token using the HTTP-only refresh token cookie
            const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/auth/refresh-token`);
            const { token } = res.data;
            
            // Store the new access token in localStorage
            localStorage.setItem('token', token);
            
            // Update react state
            setUser({ token, userId: null });
            
            // Retry the original request with the new access token
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            return axios(originalRequest);
          } catch (refreshError) {
            // Refresh token has also expired or is invalid
            console.error('Refresh token expired, logging out user', refreshError);
            
            // Clear localStorage and user state
            localStorage.removeItem('token');
            setUser(null);
            
            return Promise.reject(refreshError);
          }
        }
        
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = async (email, password) => {
    const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/auth/login`, {
      email,
      password
    });
    const { token, _id, name, email: userEmail, avatar } = res.data;
    localStorage.setItem('token', token);
    setUser({ token, userId: _id, name, email: userEmail, avatar });
    return res.data;
  };

  const signup = async (name, email, password) => {
    const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/auth/signup`, {
      name,
      email,
      password
    });
    const { token, _id, name: userName, email: userEmail, avatar } = res.data;
    localStorage.setItem('token', token);
    setUser({ token, userId: _id, name: userName, email: userEmail, avatar });
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
