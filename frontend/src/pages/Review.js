import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { emailAPI } from '../services/api';
import './Review.css';

function Review({ user, onLogout }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { subject, body, recipients } = location.state || {};

    const [previews, setPreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (!subject || !body || !recipients) {
            navigate('/dashboard');
            return;
        }

        loadPreviews();
    }, [subject, body, recipients, navigate]);

    const loadPreviews = async () => {
        setLoading(true);
        try {
            const response = await emailAPI.preview(subject, body, recipients);
            setPreviews(response.data.previews);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to generate previews');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        setSending(true);
        setError('');

        try {
            const response = await emailAPI.send(subject, body, recipients);
            setSuccess(true);

            // Navigate to history after a short delay
            setTimeout(() => {
                navigate('/history', { state: { results: response.data.results } });
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to send emails');
            setSending(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loader"></div>
                <p>Generating previews...</p>
            </div>
        );
    }

    if (success) {
        return (
            <div className="loading-screen">
                <div className="success-animation">✅</div>
                <h2>Emails Sent Successfully!</h2>
                <p>Redirecting to history...</p>
            </div>
        );
    }

    return (
        <div className="review-page">
            <nav className="navbar">
                <div className="navbar-brand">Cold Email System</div>
                <div className="navbar-nav">
                    <a href="/dashboard" className="nav-link">Dashboard</a>
                    <a href="/history" className="nav-link">History</a>
                    <span className="nav-link">{user.displayName || user.email}</span>
                    <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
                </div>
            </nav>

            <div className="container">
                <div className="review-content">
                    <h1 className="page-title">Review & Send</h1>
                    <p className="page-subtitle">
                        Review your emails before sending. This is your final checkpoint.
                    </p>

                    {error && <div className="error-message">{error}</div>}

                    <div className="review-summary card">
                        <h3>Email Summary</h3>
                        <div className="summary-grid">
                            <div className="summary-item">
                                <span className="summary-label">Total Recipients:</span>
                                <span className="summary-value">{previews.length}</span>
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Subject Template:</span>
                                <span className="summary-value">{subject}</span>
                            </div>
                        </div>
                    </div>

                    <div className="previews-container">
                        <h3 className="section-title">Email Previews</h3>
                        <p className="section-subtitle">
                            Showing personalized emails for all recipients
                        </p>

                        <div className="previews-grid">
                            {previews.map((preview, idx) => (
                                <div key={idx} className="preview-card card">
                                    <div className="preview-header">
                                        <span className="recipient-badge">To: {preview.recipient}</span>
                                        <span className="preview-number">#{idx + 1}</span>
                                    </div>
                                    <div className="preview-content">
                                        <div className="preview-field">
                                            <strong>Subject:</strong>
                                            <p>{preview.subject}</p>
                                        </div>
                                        <div className="preview-field">
                                            <strong>Body:</strong>
                                            <pre>{preview.body}</pre>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="confirmation-section card">
                        <h3>⚠️ Confirmation Required</h3>
                        <p>
                            You are about to send <strong>{previews.length} emails</strong>.
                            This action cannot be undone. Please review all emails carefully before proceeding.
                        </p>

                        <div className="action-buttons">
                            <button
                                className="btn btn-secondary"
                                onClick={() => navigate('/compose', { state: location.state })}
                            >
                                ← Back to Edit
                            </button>
                            <button
                                className="btn btn-success"
                                onClick={handleSend}
                                disabled={sending}
                            >
                                {sending ? 'Sending...' : `✉️ Send ${previews.length} Emails`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Review;
