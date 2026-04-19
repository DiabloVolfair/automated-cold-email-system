const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const authMiddleware = require('../middleware/auth');
const db = require('../database');

const router = express.Router();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(xls|xlsx)$/)) {
            cb(null, true);
        } else {
            cb(new Error('Only .xls and .xlsx files are allowed'));
        }
    }
});

// Upload and parse Excel file
router.post('/', authMiddleware, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        // Parse Excel file
        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(sheet);

        if (!data || data.length === 0) {
            return res.status(400).json({ error: 'Excel file is empty' });
        }

        // Find email column
        const firstRow = data[0];
        const emailColumn = Object.keys(firstRow).find(key =>
            key.toLowerCase().includes('email') ||
            key.toLowerCase() === 'e-mail' ||
            key.toLowerCase() === 'mail'
        );

        if (!emailColumn) {
            return res.status(400).json({
                error: 'No email column found. Please ensure your Excel file has a column named "email" or "Email"',
                availableColumns: Object.keys(firstRow)
            });
        }

        // Validate and filter data
        const validData = data.filter(row => {
            const email = row[emailColumn];
            return email && typeof email === 'string' && email.includes('@');
        });

        if (validData.length === 0) {
            return res.status(400).json({ error: 'No valid email addresses found' });
        }

        // Store upload session
        db.run(
            'INSERT INTO upload_sessions (user_id, filename, data) VALUES (?, ?, ?)',
            [req.user.id, req.file.originalname, JSON.stringify(validData)],
            function (err) {
                if (err) {
                    console.error('Error storing upload session:', err);
                    return res.status(500).json({ error: 'Failed to store upload data' });
                }

                res.json({
                    sessionId: this.lastID,
                    filename: req.file.originalname,
                    totalRows: data.length,
                    validRows: validData.length,
                    emailColumn,
                    columns: Object.keys(firstRow),
                    preview: validData.slice(0, 10).map(row => ({
                        ...row,
                        _email: row[emailColumn]
                    }))
                });
            }
        );
    } catch (error) {
        console.error('Error parsing Excel file:', error);
        res.status(500).json({ error: 'Failed to parse Excel file' });
    }
});

// Get upload session
router.get('/session/:id', authMiddleware, (req, res) => {
    db.get(
        'SELECT * FROM upload_sessions WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id],
        (err, session) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to retrieve session' });
            }
            if (!session) {
                return res.status(404).json({ error: 'Session not found' });
            }

            res.json({
                sessionId: session.id,
                filename: session.filename,
                data: JSON.parse(session.data),
                createdAt: session.created_at
            });
        }
    );
});

module.exports = router;
