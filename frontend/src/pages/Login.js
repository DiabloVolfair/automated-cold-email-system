import React, { useState } from 'react';
import { authAPI } from '../services/api';
import './Login.css';

function Login({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        displayName: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            let response;
            if (isRegister) {
                response = await authAPI.register(formData.email, formData.password, formData.displayName);
            } else {
                response = await authAPI.login(formData.email, formData.password);
            }

            onLogin(response.data.token, response.data.user);
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <div className="login-card">
                    <h1 className="login-title">Automated Cold Email System</h1>
                    <p className="login-subtitle">
                        {isRegister ? 'Create your account' : 'Sign in to continue'}
                    </p>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit} className="login-form">
                        {isRegister && (
                            <div className="form-group">
                                <label className="form-label">Display Name</label>
                                <input
                                    type="text"
                                    name="displayName"
                                    className="form-input"
                                    value={formData.displayName}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-input"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                            {loading ? 'Loading...' : (isRegister ? 'Sign Up' : 'Sign In')}
                        </button>
                    </form>

                    <div className="divider">
                        <span>OR</span>
                    </div>

                    <div className="oauth-buttons">
                        <button className="btn btn-oauth google" onClick={() => authAPI.googleLogin()}>
                            <span>🚀</span> Sign in with Google
                        </button>
                        <button className="btn btn-oauth github" onClick={() => authAPI.githubLogin()}>
                            <span>💻</span> Sign in with GitHub
                        </button>
                    </div>

                    <div className="toggle-form">
                        {isRegister ? (
                            <p>
                                Already have an account?{' '}
                                <button type="button" className="link-button" onClick={() => setIsRegister(false)}>
                                    Sign in
                                </button>
                            </p>
                        ) : (
                            <p>
                                Don't have an account?{' '}
                                <button type="button" className="link-button" onClick={() => setIsRegister(true)}>
                                    Sign up
                                </button>
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
