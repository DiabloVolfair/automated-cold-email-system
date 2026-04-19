import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadAPI } from '../services/api';
import './Dashboard.css';

function Dashboard({ user, onLogout }) {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [uploadData, setUploadData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setError('');
        setLoading(true);

        try {
            const response = await uploadAPI.uploadFile(file);
            setUploadData(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload file');
        } finally {
            setLoading(false);
        }
    };

    const handleContinue = () => {
        navigate('/compose', { state: { uploadData } });
    };

    return (
        <div className="dashboard-page">
            <nav className="navbar">
                <div className="navbar-brand">Cold Email System</div>
                <div className="navbar-nav">
                    <a href="/dashboard" className="nav-link active">Dashboard</a>
                    <a href="/history" className="nav-link">History</a>
                    <span className="nav-link">{user.displayName || user.email}</span>
                    <button className="btn btn-secondary" onClick={onLogout}>Logout</button>
                </div>
            </nav>

            <div className="container">
                <div className="dashboard-content">
                    <h1 className="page-title">Upload Excel File</h1>
                    <p className="page-subtitle">
                        Upload an Excel file (.xls or .xlsx) containing email addresses and contact information
                    </p>

                    {error && <div className="error-message">{error}</div>}

                    <div className="upload-section">
                        <div className="upload-card card">
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".xls,.xlsx"
                                style={{ display: 'none' }}
                            />

                            {!uploadData ? (
                                <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
                                    <div className="upload-icon">📁</div>
                                    <h3>Click to Upload Excel File</h3>
                                    <p>Supports .xls and .xlsx formats</p>
                                    {loading && <div className="loader"></div>}
                                </div>
                            ) : (
                                <div className="upload-success">
                                    <div className="success-icon">✅</div>
                                    <h3>File Uploaded Successfully!</h3>
                                    <div className="upload-stats">
                                        <div className="stat">
                                            <span className="stat-label">File:</span>
                                            <span className="stat-value">{uploadData.filename}</span>
                                        </div>
                                        <div className="stat">
                                            <span className="stat-label">Total Rows:</span>
                                            <span className="stat-value">{uploadData.totalRows}</span>
                                        </div>
                                        <div className="stat">
                                            <span className="stat-label">Valid Emails:</span>
                                            <span className="stat-value">{uploadData.validRows}</span>
                                        </div>
                                        <div className="stat">
                                            <span className="stat-label">Email Column:</span>
                                            <span className="stat-value">{uploadData.emailColumn}</span>
                                        </div>
                                    </div>

                                    {uploadData.preview && uploadData.preview.length > 0 && (
                                        <div className="preview-section">
                                            <h4>Preview (First 10 rows)</h4>
                                            <div className="table-wrapper">
                                                <table className="table">
                                                    <thead>
                                                        <tr>
                                                            {uploadData.columns.map(col => (
                                                                <th key={col}>{col}</th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {uploadData.preview.map((row, idx) => (
                                                            <tr key={idx}>
                                                                {uploadData.columns.map(col => (
                                                                    <td key={col}>{row[col] || '-'}</td>
                                                                ))}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}

                                    <div className="action-buttons">
                                        <button className="btn btn-secondary" onClick={() => {
                                            setUploadData(null);
                                            fileInputRef.current.value = '';
                                        }}>
                                            Upload Different File
                                        </button>
                                        <button className="btn btn-primary" onClick={handleContinue}>
                                            Continue to Compose →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
