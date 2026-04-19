import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function AuthSuccess({ onLogin }) {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const token = params.get('token');

        if (token) {
            // Store token and redirect
            onLogin(token, null);
            navigate('/dashboard');
        } else {
            navigate('/login');
        }
    }, [location, navigate, onLogin]);

    return (
        <div className="loading-screen">
            <div className="loader"></div>
            <p>Completing authentication...</p>
        </div>
    );
}

export default AuthSuccess;
