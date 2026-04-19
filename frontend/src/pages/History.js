import React, { useState, useEffect } from 'react';
import { historyAPI } from '../services/api';
import './History.css';

function History({ user, onLogout }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [stats, setStats] = useState({ total: 0, sent: 0, failed: 0 });

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        setLoading(true);
        try {
            const response = await historyAPI.getHistory(100, 0);
            setHistory(response.data.history);

            // Calculate stats
            const sent = response.data.history.filter(h => h.status === 'sent').length;
            const failed = response.data.history.filter(h => h.status === 'failed').length;
            setStats({
                total: response.data.total,
                sent,
                failed
            });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load history');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loader"></div>
                <p>Loading history...</p>
            </div>
        );
    }

    return (
        <div className="history-page">
            <nav className="navbar">
                <div className="navbar-brand">Cold Email System</div>
                <div className="navbar-nav">
                    <a href="/dashboard" className="nav-link">Dashboard</a>
                    <a href="/history" className="nav-link active">History</a>
                    <span className="nav-link">{user.displayName || user.email}</span>
                    <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
                </div>
            </nav>

            <div className="container">
                <div className="history-content">
                    <h1 className="page-title">Email History</h1>
                    <p className="page-subtitle">
                        Track all sent emails and their status
                    </p>

                    {error && <div className="error-message">{error}</div>}

                    <div className="stats-container">
                        <div className="stat-card card">
                            <div className="stat-icon">📧</div>
                            <div className="stat-info">
                                <div className="stat-value">{stats.total}</div>
                                <div className="stat-label">Total Emails</div>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon">✅</div>
                            <div className="stat-info">
                                <div className="stat-value">{stats.sent}</div>
                                <div className="stat-label">Successfully Sent</div>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon">❌</div>
                            <div className="stat-info">
                                <div className="stat-value">{stats.failed}</div>
                                <div className="stat-label">Failed</div>
                            </div>
                        </div>
                    </div>

                    <div className="history-table-container card">
                        {history.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">📭</div>
                                <h3>No Email History Yet</h3>
                                <p>Start by uploading an Excel file and composing your first email!</p>
                                <a href="/dashboard" className="btn btn-primary">
                                    Go to Dashboard
                                </a>
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Recipient</th>
                                            <th>Subject</th>
                                            <th>Status</th>
                                            <th>Sent At</th>
                                            <th>Error</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {history.map((email) => (
                                            <tr key={email.id}>
                                                <td>{email.recipient}</td>
                                                <td className="subject-cell">{email.subject}</td>
                                                <td>
                                                    <span className={`badge ${email.status === 'sent' ? 'badge-success' : 'badge-error'}`}>
                                                        {email.status}
                                                    </span>
                                                </td>
                                                <td>{formatDate(email.sent_at)}</td>
                                                <td className="error-cell">
                                                    {email.error_message || '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default History;
