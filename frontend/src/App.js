import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Compose from './pages/Compose';
import Review from './pages/Review';
import History from './pages/History';
import AuthSuccess from './pages/AuthSuccess';
import { authAPI } from './services/api';
import './App.css';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await authAPI.getMe();
                setUser(response.data.user);
            } catch (error) {
                console.error('Auth check failed:', error);
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    };

    const handleLogin = (token, userData) => {
        localStorage.setItem('token', token);
        setUser(userData);
    };

    const handleLogout = async () => {
        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Logout failed:', error);
        }
        localStorage.removeItem('token');
        setUser(null);
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loader"></div>
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={
                    user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />
                } />
                <Route path="/auth-success" element={<AuthSuccess onLogin={handleLogin} />} />
                <Route path="/dashboard" element={
                    user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
                } />
                <Route path="/compose" element={
                    user ? <Compose user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
                } />
                <Route path="/review" element={
                    user ? <Review user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
                } />
                <Route path="/history" element={
                    user ? <History user={user} onLogout={handleLogout} /> : <Navigate to="/login" />
                } />
                <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
