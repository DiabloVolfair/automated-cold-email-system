import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { emailAPI } from '../services/api';
import './Compose.css';

function Compose({ user, onLogout }) {
    const navigate = useNavigate();
    const location = useLocation();
    const uploadData = location.state?.uploadData;

    const [activeTab, setActiveTab] = useState('manual');
    const [formData, setFormData] = useState({
        subject: '',
        body: '',
        purpose: 'job application',
        tone: 'professional',
        additionalContext: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!uploadData) {
            navigate('/dashboard');
        }
    }, [uploadData, navigate]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleGenerateAI = async () => {
        setError('');
        setLoading(true);

        try {
            const response = await emailAPI.generate(
                formData.purpose,
                formData.tone,
                formData.additionalContext
            );
            setFormData({
                ...formData,
                subject: response.data.subject,
                body: response.data.body
            });
            setActiveTab('manual');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to generate email');
        } finally {
            setLoading(false);
        }
    };

    const handlePreview = () => {
        if (!formData.subject || !formData.body) {
            setError('Please enter both subject and body');
            return;
        }
        navigate('/review', {
            state: {
                subject: formData.subject,
                body: formData.body,
                recipients: uploadData.preview
            }
        });
    };

    if (!uploadData) return null;

    return (
        <div className="compose-page">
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
                <div className="compose-content">
                    <h1 className="page-title">Compose Email</h1>
                    <p className="page-subtitle">
                        Create your message using manual editor or AI generation
                    </p>

                    {error && <div className="error-message">{error}</div>}

                    <div className="compose-container">
                        <div className="tabs">
                            <button
                                className={`tab ${activeTab === 'manual' ? 'active' : ''}`}
                                onClick={() => setActiveTab('manual')}
                            >
                                ✍️ Manual Editor
                            </button>
                            <button
                                className={`tab ${activeTab === 'ai' ? 'active' : ''}`}
                                onClick={() => setActiveTab('ai')}
                            >
                                🤖 AI Generated
                            </button>
                        </div>

                        <div className="tab-content card">
                            {activeTab === 'manual' ? (
                                <div className="manual-editor">
                                    <div className="form-group">
                                        <label className="form-label">Subject Line</label>
                                        <input
                                            type="text"
                                            name="subject"
                                            className="form-input"
                                            value={formData.subject}
                                            onChange={handleChange}
                                            placeholder="Enter email subject (use {{placeholders}} like {{name}}, {{company}})"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Email Body</label>
                                        <textarea
                                            name="body"
                                            className="form-textarea"
                                            value={formData.body}
                                            onChange={handleChange}
                                            placeholder="Enter email body (use {{placeholders}} like {{name}}, {{company}}, {{position}})"
                                            rows="12"
                                        />
                                    </div>

                                    <div className="placeholder-hint">
                                        <strong>💡 Tip:</strong> Use placeholders like <code>{'{{name}}'}</code>, <code>{'{{company}}'}</code>,
                                        <code>{'{{position}}'}</code>, or any column from your Excel file
                                    </div>
                                </div>
                            ) : (
                                <div className="ai-generator">
                                    <div className="form-group">
                                        <label className="form-label">Purpose</label>
                                        <select
                                            name="purpose"
                                            className="form-input"
                                            value={formData.purpose}
                                            onChange={handleChange}
                                        >
                                            <option value="job application">Job Application</option>
                                            <option value="networking">Networking</option>
                                            <option value="general">General Inquiry</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Tone</label>
                                        <select
                                            name="tone"
                                            className="form-input"
                                            value={formData.tone}
                                            onChange={handleChange}
                                        >
                                            <option value="professional">Professional</option>
                                            <option value="casual">Casual</option>
                                            <option value="formal">Formal</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Additional Context (Optional)</label>
                                        <textarea
                                            name="additionalContext"
                                            className="form-textarea"
                                            value={formData.additionalContext}
                                            onChange={handleChange}
                                            placeholder="Add any specific details you want to include..."
                                            rows="4"
                                        />
                                    </div>

                                    <button
                                        className="btn btn-primary btn-block"
                                        onClick={handleGenerateAI}
                                        disabled={loading}
                                    >
                                        {loading ? 'Generating...' : '✨ Generate Email with AI'}
                                    </button>

                                    {formData.subject && formData.body && (
                                        <div className="generated-preview">
                                            <h4>Generated Email:</h4>
                                            <div className="preview-box">
                                                <strong>Subject:</strong> {formData.subject}
                                            </div>
                                            <div className="preview-box">
                                                <strong>Body:</strong>
                                                <pre>{formData.body}</pre>
                                            </div>
                                            <p className="hint">Switch to Manual Editor tab to edit or customize</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="action-buttons">
                                <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                                    ← Back to Upload
                                </button>
                                <button
                                    className="btn btn-success"
                                    onClick={handlePreview}
                                    disabled={!formData.subject || !formData.body}
                                >
                                    Preview & Review →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Compose;
