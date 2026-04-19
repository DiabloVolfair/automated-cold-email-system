const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Check session-based auth first
    if (req.isAuthenticated && req.isAuthenticated()) {
        return next();
    }

    // Check JWT token
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = { id: decoded.userId };
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

module.exports = authMiddleware;
