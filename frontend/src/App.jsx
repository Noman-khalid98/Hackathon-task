import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Login from './components/Login';
import Signup from './components/Signup';
import Profile from './components/Profile';
import { authAPI, isTokenExpired } from './utils/authAPI';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing authentication on app load
  useEffect(() => {
    const validateTokenAndLogin = async () => {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      
      if (!savedToken || !savedUser) {
        setIsLoading(false);
        return;
      }

      // Check if token is expired
      if (isTokenExpired(savedToken)) {
        console.log('Token is expired, clearing storage');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLoading(false);
        return;
      }

      try {
        const userData = JSON.parse(savedUser);
        
        // Validate token with backend
        const response = await authAPI.getProfile(savedToken);
        
        if (response.success) {
          // Token is valid, restore user session
          setUser(userData);
          setToken(savedToken);
          setIsAuthenticated(true);
          console.log('User session restored successfully');
        } else {
          // Token is invalid, clear storage
          console.log('Token validation failed, clearing storage');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('Error validating token:', error);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    };

    validateTokenAndLogin();
  }, []);

  // Listen for token expiration events
  useEffect(() => {
    const handleTokenExpired = () => {
      console.log('Token expired event received, logging out user');
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    };

    window.addEventListener('tokenExpired', handleTokenExpired);
    
    return () => {
      window.removeEventListener('tokenExpired', handleTokenExpired);
    };
  }, []);

  const handleLogin = (userData) => {
    console.log('handleLogin called with:', userData); // Debug log
    
    setUser(userData);
    setToken(userData.token);
    setIsAuthenticated(true);
    
    // Store token and user data separately
    if (userData.token) {
      localStorage.setItem('token', userData.token);
      localStorage.setItem('user', JSON.stringify(userData));
      console.log('Token stored:', userData.token); // Debug log
    } else {
      console.warn('No token received from backend'); // Debug log
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    
    // Clear all stored data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Function to get current token (useful for API calls)
  const getToken = () => {
    return token || localStorage.getItem('token');
  };

  // Show loading screen while validating token
  if (isLoading) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
        <main className="main-content">
          <Routes>
            <Route 
              path="/" 
              element={
                isAuthenticated && user && token ? (
                  <Home user={user} token={token} getToken={getToken} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            <Route 
              path="/login" 
              element={
                isAuthenticated ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login onLogin={handleLogin} />
                )
              } 
            />
            <Route 
              path="/signup" 
              element={
                isAuthenticated ? (
                  <Navigate to="/" replace />
                ) : (
                  <Signup onLogin={handleLogin} />
                )
              } 
            />
            <Route 
              path="/profile" 
              element={
                isAuthenticated ? (
                  <Profile user={user} token={token} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
