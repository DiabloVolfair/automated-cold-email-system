
# Automated Cold Email Web App – UI + System Design Brief

## Purpose of This File
This document explains **what the product is**, **what the UI represents**, and **how the system is designed underneath**.
It is meant to be dropped into Antigravity or any agentic system so it can understand intent, scope, and architecture without guessing.

---

## Product Summary
This is a web application that allows users to:
- Upload an Excel file containing email addresses (HRs, recruiters)
- Compose or AI-generate professional cold emails
- Preview personalized emails
- Send them safely using Gmail
- Track sending history

Primary users are job seekers and early‑career professionals.

The product prioritizes:
- Simplicity
- Safety (rate limits, no spam blasts)
- Human control over AI
- Clean, modern UI

---

## UI Mockup Explanation (Conceptual)

The mockup represents **five main screens** in a linear workflow.

### 1. Login Screen
Purpose:
- Authenticate the user securely

Elements:
- App name and short description
- Sign in with Google
- Sign in with GitHub
- Email + password login
- Minimal design, no distractions

System meaning:
- OAuth tokens are required later for Gmail sending
- This screen gates all functionality

---

### 2. Dashboard / Upload Screen
Purpose:
- Entry point after login
- Upload Excel file

Elements:
- Upload area for `.xls` or `.xlsx`
- Clear instruction text
- No secondary actions

System meaning:
- File is parsed server-side
- Data validation starts here
- Invalid rows are filtered before use

---

### 3. Email Composition Screen
Purpose:
- Create the message to be sent

Two tabs:
- Manual Email
- AI Generated Email

Manual:
- Subject input
- Body input
- Supports placeholders like {{name}}, {{company}}

AI:
- Predefined templates
- AI generates a short, professional email
- User can edit freely

System meaning:
- AI is assistive only
- No email is sent without explicit user approval

---

### 4. Review & Send Screen
Purpose:
- Final checkpoint before sending

Elements:
- Rendered preview of emails
- Dynamic fields highlighted
- Back button to edit
- Send button

System meaning:
- Confirms user intent
- Locks content before queueing jobs
- Prevents accidental sends

---

### 5. History Screen
Purpose:
- Transparency and reuse

Elements:
- Table of sent emails
- Recipient
- Subject
- Status (sent / failed)
- Timestamp

System meaning:
- Logs are stored for accountability
- Enables resend and template reuse
- Useful for debugging failures

---

## System Design Overview

### High-Level Architecture

Frontend:
- React or similar SPA
- Handles UI, previews, and user interactions

Backend:
- REST or API-based service
- Handles auth, file parsing, AI calls, and email jobs

Database:
- Users
- OAuth tokens
- Email logs
- Templates

Queue / Worker:
- Handles email sending asynchronously
- Applies rate limits
- Prevents spam behavior

External Services:
- Gmail API (sending emails)
- AI API (message generation)

---

### Data Flow

1. User logs in
2. OAuth token stored securely
3. User uploads Excel file
4. Backend parses and validates data
5. User composes or generates email
6. User reviews final output
7. Emails are queued
8. Worker sends emails one by one
9. Status is logged and displayed

---

### Key Design Patterns Used

- Wizard-style UX flow
- Human-in-the-loop AI
- Async job queue
- Rate-limited external API usage
- Least-privilege OAuth scopes

---

## Scalability Considerations

- Stateless backend services
- Horizontal scaling possible
- Queue isolates traffic spikes
- Per-user rate limits prevent abuse

---

## Safety & Abuse Prevention

- No bulk blast sending
- Email sending throttled
- OAuth scopes restricted
- Logs for traceability
- No long-term storage of email content

---

## What This System Is NOT

- Not a newsletter tool
- Not a CRM
- Not a marketing automation platform
- Not fully autonomous AI outreach

---

## Design Philosophy

The system should feel:
- Predictable
- Calm
- Boring in the best way

Users should always understand:
- What is happening
- What will happen next
- What data is being used

Automation exists to reduce effort, not remove responsibility.
