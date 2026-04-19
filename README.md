# Automated Cold Email System

A professional web application for sending personalized cold emails to multiple recipients. Built with React, Node.js, Express, and SQLite.

## Features

- 🔐 **Multiple Authentication Options**
  - Email & Password
  - Google OAuth (with Gmail API access)
  - GitHub OAuth

- 📁 **Excel Upload & Parsing**
  - Support for `.xls` and `.xlsx` files
  - Automatic email column detection
  - Data validation and preview

- ✉️ **Email Composition**
  - Manual editor with placeholder support
  - AI-assisted email generation
  - Template saving and reuse

- 👁️ **Review & Send**
  - Preview all emails before sending
  - Human approval required
  - Rate-limited sending (2 seconds between emails)

- 📊 **History & Tracking**
  - Complete send history
  - Success/failure status tracking
  - Detailed error messages

## Tech Stack

- **Frontend**: React 18, React Router, Axios
- **Backend**: Node.js, Express
- **Database**: SQLite
- **External APIs**: Gmail API, OpenAI (optional)
- **Authentication**: Passport.js with multiple strategies

## Prerequisites

Before you begin, ensure you have installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)

## Installation

### 1. Clone or Navigate to the Project

```bash
cd d:\AGFinanceProject
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

#### Backend Configuration

1. Copy the example environment file:
   ```bash
   cd backend
   copy .env.example .env
   ```

2. Edit `.env` and update the following:

```env
# Required
PORT=5000
JWT_SECRET=your-strong-secret-key-here
SESSION_SECRET=your-session-secret-here

# Optional - Google OAuth (for Gmail sending)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Optional - GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=http://localhost:5000/auth/github/callback

# Optional - AI Email Generation
OPENAI_API_KEY=your-openai-api-key
```

#### Frontend Configuration

The frontend `.env` is already configured. Default:
```env
REACT_APP_API_URL=http://localhost:5000
```

## Setting Up OAuth (Optional)

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google+ API** and **Gmail API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Add authorized redirect URI: `http://localhost:5000/auth/google/callback`
6. Copy Client ID and Client Secret to your `.env`

### GitHub OAuth Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Set Authorization callback URL: `http://localhost:5000/auth/github/callback`
4. Copy Client ID and Client Secret to your `.env`

### OpenAI API (Optional)

1. Go to [OpenAI API](https://platform.openai.com/api-keys)
2. Create an API key
3. Add to `.env` as `OPENAI_API_KEY`

**Note**: If no OpenAI key is provided, the app will use built-in email templates.

## Running the Application

### Option 1: Run Both Servers Manually

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Option 2: Development Mode with Auto-Reload

**Backend (with nodemon):**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm start
```

The application will open at `http://localhost:3000`

## Testing Without Gmail Credentials

You can test the core functionality without setting up Gmail API:

1. **Use Email/Password Registration**
   - Click "Sign up" on the login page
   - Create an account with any email

2. **Upload Excel File**
   - Create a sample Excel file with an "email" column
   - Upload and preview the data

3. **Compose Email**
   - Use the manual editor or AI generation
   - Add placeholders like `{{name}}`, `{{company}}`

4. **Review Emails**
   - Preview how emails will look with placeholders replaced

5. **Send Attempt**
   - The send will fail without Gmail credentials, but you'll see the error logged in history

## Sample Excel File Format

Create an Excel file with these columns:

| email | name | company | position |
|-------|------|---------|----------|
| john@example.com | John Doe | TechCorp | HR Manager |
| jane@example.com | Jane Smith | StartupInc | Recruiter |

The app will automatically detect the email column and allow you to use other columns as placeholders.

## Usage Flow

1. **Login** - Choose authentication method
2. **Dashboard** - Upload Excel file with recipient data
3. **Compose** - Write email manually or use AI generation
4. **Review** - Preview all personalized emails
5. **Send** - Confirm and send (rate-limited to 2s between emails)
6. **History** - View send results and track status

## Project Structure

```
AGFinanceProject/
├── backend/
│   ├── routes/         # API routes
│   ├── services/       # Business logic (AI, Email)
│   ├── middleware/     # Auth middleware
│   ├── database.js     # SQLite setup
│   ├── server.js       # Express server
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/      # React pages
│   │   ├── services/   # API client
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register with email/password
- `POST /auth/login` - Login with email/password
- `GET /auth/google` - Google OAuth
- `GET /auth/github` - GitHub OAuth
- `GET /auth/me` - Get current user

### Upload
- `POST /api/upload` - Upload Excel file
- `GET /api/upload/session/:id` - Get upload session

### Email
- `POST /api/email/generate` - AI email generation
- `POST /api/email/preview` - Preview emails
- `POST /api/email/send` - Send emails
- `POST /api/email/template` - Save template
- `GET /api/email/templates` - Get templates

### History
- `GET /api/history` - Get email history
- `GET /api/history/:id` - Get specific email

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on email sends (2 seconds between emails)
- Session-based OAuth with secure cookies
- Input validation and sanitization

## Troubleshooting

### Common Issues

**1. Port already in use**
```bash
# Change PORT in backend/.env to a different number
PORT=5001
```

**2. Database errors**
```bash
# Delete and recreate database
cd backend
del database.sqlite
npm start
```

**3. Gmail sending fails**
- Ensure Google OAuth is set up correctly
- Check that Gmail API is enabled
- Verify OAuth scopes include `gmail.send`

**4. AI generation not working**
- Add OpenAI API key to `.env`
- Or use the built-in stub templates

## Design Philosophy

This system follows these principles:

- ✅ **Predictable** - Clear user flow with no surprises
- ✅ **Safe** - Rate limits prevent spam behavior
- ✅ **Human-in-the-loop** - Approval required before sending
- ✅ **Transparent** - Full visibility into what's happening
- ✅ **Simple** - No unnecessary features or complexity

## What This System Is NOT

- ❌ Not a newsletter tool
- ❌ Not a CRM platform
- ❌ Not marketing automation
- ❌ Not fully autonomous AI

## License

This project is created for educational and professional purposes.

## Support

For issues or questions, please check:
1. This README
2. The `automated_cold_email_system_brief.md` file
3. Environment variable configuration

---

**Built with ❤️ following modern web development best practices**
