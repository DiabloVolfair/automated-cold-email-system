const express = require('express');
const authMiddleware = require('../middleware/auth');
const aiService = require('../services/aiService');
const emailService = require('../services/emailService');
const db = require('../database');

const router = express.Router();

// Generate email with AI
router.post('/generate', authMiddleware, async (req, res) => {
    try {
        const { purpose, tone, additionalContext } = req.body;

        const email = await aiService.generateEmail({
            purpose: purpose || 'job application',
            tone: tone || 'professional',
            additionalContext: additionalContext || ''
        });

        res.json(email);
    } catch (error) {
        console.error('Error generating email:', error);
        res.status(500).json({ error: 'Failed to generate email' });
    }
});

// Preview emails with placeholders replaced
router.post('/preview', authMiddleware, (req, res) => {
    try {
        const { subject, body, recipients } = req.body;

        if (!subject || !body || !recipients || !Array.isArray(recipients)) {
            return res.status(400).json({ error: 'Subject, body, and recipients array are required' });
        }

        const previews = recipients.map(recipient => {
            const replacedSubject = emailService.replacePlaceholders(subject, recipient);
            const replacedBody = emailService.replacePlaceholders(body, recipient);

            return {
                recipient: recipient._email || recipient.email,
                subject: replacedSubject,
                body: replacedBody
            };
        });

        res.json({ previews });
    } catch (error) {
        console.error('Error creating preview:', error);
        res.status(500).json({ error: 'Failed to create email preview' });
    }
});

// Send emails
router.post('/send', authMiddleware, async (req, res) => {
    try {
        const { subject, body, recipients } = req.body;

        if (!subject || !body || !recipients || !Array.isArray(recipients)) {
            return res.status(400).json({ error: 'Subject, body, and recipients array are required' });
        }

        // Prepare emails with placeholders replaced
        const emails = recipients.map(recipient => {
            const replacedSubject = emailService.replacePlaceholders(subject, recipient);
            const replacedBody = emailService.replacePlaceholders(body, recipient);

            return {
                recipient: recipient._email || recipient.email,
                subject: replacedSubject,
                body: replacedBody
            };
        });

        // Queue and send emails
        const results = await emailService.queueEmails(req.user.id, emails);

        res.json({
            message: 'Emails processed',
            results
        });
    } catch (error) {
        console.error('Error sending emails:', error);
        res.status(500).json({ error: 'Failed to send emails' });
    }
});

// Save template
router.post('/template', authMiddleware, (req, res) => {
    const { subject, body } = req.body;

    if (!subject || !body) {
        return res.status(400).json({ error: 'Subject and body are required' });
    }

    db.run(
        'INSERT INTO templates (user_id, subject, body) VALUES (?, ?, ?)',
        [req.user.id, subject, body],
        function (err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to save template' });
            }

            res.json({
                id: this.lastID,
                message: 'Template saved successfully'
            });
        }
    );
});

// Get templates
router.get('/templates', authMiddleware, (req, res) => {
    db.all(
        'SELECT * FROM templates WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id],
        (err, templates) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to retrieve templates' });
            }
            res.json({ templates });
        }
    );
});

module.exports = router;
