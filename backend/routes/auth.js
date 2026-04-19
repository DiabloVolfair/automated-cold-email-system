const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const passport = require('../passport-config');
const db = require('../database');

const router = express.Router();

// Email/Password Registration
router.post('/register', async (req, res) => {
    const { email, password, displayName } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO users (email, password, display_name, provider) VALUES (?, ?, ?, ?)',
            [email, hashedPassword, displayName || email.split('@')[0], 'local'],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(400).json({ error: 'Email already exists' });
                    }
                    return res.status(500).json({ error: 'Registration failed' });
                }

                const token = jwt.sign({ userId: this.lastID }, process.env.JWT_SECRET || 'your-secret-key', {
                    expiresIn: '7d'
                });

                res.json({
                    token,
                    user: {
                        id: this.lastID,
                        email,
                        displayName: displayName || email.split('@')[0]
                    }
                });
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Email/Password Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    db.get('SELECT * FROM users WHERE email = ? AND provider = ?', [email, 'local'], async (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Login failed' });
        }

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        try {
            const match = await bcrypt.compare(password, user.password);

            if (!match) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'your-secret-key', {
                expiresIn: '7d'
            });

            res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    displayName: user.display_name
                }
            });
        } catch (error) {
            res.status(500).json({ error: 'Login failed' });
        }
    });
});

// Google OAuth
router.get('/google', passport.authenticate('google', {
    scope: ['profile', 'email', 'https://www.googleapis.com/auth/gmail.send']
}));

router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/login` }),
    (req, res) => {
        const token = jwt.sign({ userId: req.user.id }, process.env.JWT_SECRET || 'your-secret-key', {
            expiresIn: '7d'
        });
        res.redirect(`${process.env.FRONTEND_URL}/auth-success?token=${token}`);
    }
);

// GitHub OAuth
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get('/github/callback',
    passport.authenticate('github', { failureRedirect: `${process.env.FRONTEND_URL}/login` }),
    (req, res) => {
        const token = jwt.sign({ userId: req.user.id }, process.env.JWT_SECRET || 'your-secret-key', {
            expiresIn: '7d'
        });
        res.redirect(`${process.env.FRONTEND_URL}/auth-success?token=${token}`);
    }
);

// Get current user
router.get('/me', (req, res) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

            db.get('SELECT id, email, display_name, provider FROM users WHERE id = ?', [decoded.userId], (err, user) => {
                if (err || !user) {
                    return res.status(401).json({ error: 'User not found' });
                }
                res.json({ user });
            });
        } catch (error) {
            return res.status(401).json({ error: 'Invalid token' });
        }
    } else {
        res.json({
            user: {
                id: req.user.id,
                email: req.user.email,
                displayName: req.user.display_name,
                provider: req.user.provider
            }
        });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.logout(() => {
        res.json({ message: 'Logged out successfully' });
    });
});

module.exports = router;
