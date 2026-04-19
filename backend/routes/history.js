const express = require('express');
const authMiddleware = require('../middleware/auth');
const db = require('../database');

const router = express.Router();

// Get email history
router.get('/', authMiddleware, (req, res) => {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    db.all(
        `SELECT * FROM email_history 
     WHERE user_id = ? 
     ORDER BY sent_at DESC 
     LIMIT ? OFFSET ?`,
        [req.user.id, limit, offset],
        (err, history) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to retrieve history' });
            }

            db.get(
                'SELECT COUNT(*) as total FROM email_history WHERE user_id = ?',
                [req.user.id],
                (err, count) => {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to retrieve count' });
                    }

                    res.json({
                        history,
                        total: count.total,
                        limit,
                        offset
                    });
                }
            );
        }
    );
});

// Get single email from history
router.get('/:id', authMiddleware, (req, res) => {
    db.get(
        'SELECT * FROM email_history WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, email) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to retrieve email' });
            }
            if (!email) {
                return res.status(404).json({ error: 'Email not found' });
            }
            res.json(email);
        }
    );
});

module.exports = router;
