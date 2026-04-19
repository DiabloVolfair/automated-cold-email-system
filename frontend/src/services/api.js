import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth API
export const authAPI = {
    register: (email, password, displayName) =>
        api.post('/auth/register', { email, password, displayName }),

    login: (email, password) =>
        api.post('/auth/login', { email, password }),

    getMe: () =>
        api.get('/auth/me'),

    logout: () =>
        api.post('/auth/logout'),

    googleLogin: () => {
        window.location.href = `${API_URL}/auth/google`;
    },

    githubLogin: () => {
        window.location.href = `${API_URL}/auth/github`;
    },
};

// Upload API
export const uploadAPI = {
    uploadFile: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/api/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },

    getSession: (sessionId) =>
        api.get(`/api/upload/session/${sessionId}`),
};

// Email API
export const emailAPI = {
    generate: (purpose, tone, additionalContext) =>
        api.post('/api/email/generate', { purpose, tone, additionalContext }),

    preview: (subject, body, recipients) =>
        api.post('/api/email/preview', { subject, body, recipients }),

    send: (subject, body, recipients) =>
        api.post('/api/email/send', { subject, body, recipients }),

    saveTemplate: (subject, body) =>
        api.post('/api/email/template', { subject, body }),

    getTemplates: () =>
        api.get('/api/email/templates'),
};

// History API
export const historyAPI = {
    getHistory: (limit = 100, offset = 0) =>
        api.get(`/api/history?limit=${limit}&offset=${offset}`),

    getEmail: (id) =>
        api.get(`/api/history/${id}`),
};

export default api;
