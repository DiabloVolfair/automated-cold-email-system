const { google } = require('googleapis');
const db = require('../database');

class EmailService {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
        this.rateLimitDelay = 2000; // 2 seconds between emails
    }

    async sendEmail(userId, recipient, subject, body) {
        return new Promise((resolve, reject) => {
            // Get user's OAuth tokens
            db.get('SELECT * FROM users WHERE id = ?', [userId], async (err, user) => {
                if (err || !user) {
                    return reject(new Error('User not found'));
                }

                if (!user.access_token) {
                    return reject(new Error('Gmail not connected. Please authenticate with Google.'));
                }

                try {
                    // Create OAuth2 client
                    const oauth2Client = new google.auth.OAuth2(
                        process.env.GOOGLE_CLIENT_ID,
                        process.env.GOOGLE_CLIENT_SECRET,
                        process.env.GOOGLE_CALLBACK_URL
                    );

                    oauth2Client.setCredentials({
                        access_token: user.access_token,
                        refresh_token: user.refresh_token
                    });

                    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

                    // Create email
                    const email = [
                        `To: ${recipient}`,
                        'Content-Type: text/plain; charset=utf-8',
                        'MIME-Version: 1.0',
                        `Subject: ${subject}`,
                        '',
                        body
                    ].join('\n');

                    const encodedEmail = Buffer.from(email)
                        .toString('base64')
                        .replace(/\+/g, '-')
                        .replace(/\//g, '_')
                        .replace(/=+$/, '');

                    // Send email
                    await gmail.users.messages.send({
                        userId: 'me',
                        requestBody: {
                            raw: encodedEmail
                        }
                    });

                    resolve({ success: true });
                } catch (error) {
                    console.error('Error sending email:', error);
                    reject(error);
                }
            });
        });
    }

    async queueEmails(userId, emails) {
        const results = [];

        // Check if user has Gmail credentials
        const user = await new Promise((resolve, reject) => {
            db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
                if (err) return reject(err);
                resolve(user);
            });
        });

        const testMode = !user || !user.access_token;

        if (testMode) {
            console.log('📧 TEST MODE: No Gmail credentials found. Simulating email sends...');
        }

        for (const email of emails) {
            const { recipient, subject, body } = email;

            try {
                if (testMode) {
                    // Test mode: simulate successful send
                    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay

                    console.log(`✅ [TEST MODE] Simulated send to: ${recipient}`);

                    // Log success
                    db.run(
                        'INSERT INTO email_history (user_id, recipient, subject, body, status) VALUES (?, ?, ?, ?, ?)',
                        [userId, recipient, subject, body, 'sent']
                    );

                    results.push({ recipient, status: 'sent', error: null });
                } else {
                    // Real mode: actually send via Gmail
                    await this.sendEmail(userId, recipient, subject, body);

                    // Log success
                    db.run(
                        'INSERT INTO email_history (user_id, recipient, subject, body, status) VALUES (?, ?, ?, ?, ?)',
                        [userId, recipient, subject, body, 'sent']
                    );

                    results.push({ recipient, status: 'sent', error: null });
                }
            } catch (error) {
                // Log failure
                db.run(
                    'INSERT INTO email_history (user_id, recipient, subject, body, status, error_message) VALUES (?, ?, ?, ?, ?, ?)',
                    [userId, recipient, subject, body, 'failed', error.message]
                );

                results.push({ recipient, status: 'failed', error: error.message });
            }

            // Rate limiting - wait between emails
            if (emails.indexOf(email) < emails.length - 1) {
                await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay));
            }
        }

        if (testMode) {
            console.log('📧 TEST MODE: All emails simulated. To send real emails, authenticate with Google.');
        }

        return results;
    }

    replacePlaceholders(template, data) {
        let result = template;

        Object.keys(data).forEach(key => {
            const regex = new RegExp(`{{${key}}}`, 'gi');
            result = result.replace(regex, data[key] || '');
        });

        return result;
    }
}

module.exports = new EmailService();
