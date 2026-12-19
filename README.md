
# Cue — Modern URL Shortener & Link Analytics

<p align="center">
  <strong>A modern, privacy-conscious URL shortening platform with link management, analytics, and custom domain support.</strong>
</p>

<p align="center">
  <a href="https://cue-frontend-sigma.vercel.app/">Live Demo</a> ·
  <a href="https://github.com/jefrinbinoy/Cue-URL_Shortener">Source Code</a>
</p>

---

## Overview

**Cue** is a full-stack URL shortening platform designed to make creating, managing, and tracking shortened links simple and efficient.

Beyond basic URL shortening, Cue provides authenticated link management, click analytics, password-protected links, expiration settings, and custom domain support.

The project focuses on backend engineering concepts such as session-based authentication, database design, caching, and asynchronous data processing.

## Features

### URL Management
- Generate unique, shortened URLs.
- Manage links from a centralised dashboard.
- Support link expiration.
- Create password-protected links.
- Configure custom domains.
- View and manage created links.

### Analytics
- Track link clicks.
- View click activity over time.
- Analyse traffic trends.
- Examine available visitor information, including device, browser, operating system and geographic data.
- View aggregate link statistics.

### Authentication & Security
- User registration and login.
- Email verification using Resend.
- Secure password hashing with bcrypt.
- Password strength validation.
- Password reset through email.
- HTTP-only cookie-based authentication.
- Redis-backed session management.
- Server-side authentication checks.
- Logout and session invalidation.

### User Experience
- Responsive dashboard.
- Interactive analytics visualisations.
- Account management dropdown.
- Password visibility controls.
- Real-time password strength indicator.
- Mobile-friendly navigation.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Caching & Sessions | Redis |
| Email Delivery | Resend |
| Authentication | Cookie-based sessions, bcrypt |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | Neon |
| Redis Hosting | Upstash |

## Architecture

```text
                 Client
                   |
                   v
            React + Vite
                   |
                   | HTTP / API
                   | Cookie credentials
                   v
             Express API
                   |
          +--------+--------+
          |        |        |
          v        v        v
       Neon    Upstash   Resend
    PostgreSQL   Redis    Email
          |        |
          v        v
       Persistent  Session
         Data      Storage
```

### Key Engineering Decisions

**1. PostgreSQL for persistent data**

PostgreSQL stores users, shortened URLs, custom domains, click events and aggregated analytics.

**2. Redis for session management**

Redis stores server-side user sessions with expiration. The browser receives an HTTP-only session cookie rather than storing authentication tokens in local storage.

**3. Drizzle ORM**

Drizzle provides a type-safe way to define database schemas and interact with PostgreSQL.

**4. Email verification**

Resend handles transactional emails for account verification and password resets. Accounts must complete email verification before logging in.

**5. Separation of frontend and backend**

The frontend and backend are independently deployed, communicating through REST API endpoints.

## Getting Started

### Prerequisites

Make sure you have:

- Node.js
- npm
- PostgreSQL database
- Redis instance
- Resend account and API key

### 1. Clone the repository

```bash
git clone https://github.com/jefrinbinoy/Cue-URL_Shortener.git

cd Cue-URL_Shortener
```

### 2. Install dependencies

Install the root/backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create the appropriate environment files for the backend and frontend.

**Backend environment variables**

```env
PORT=3000
NODE_ENV=development

DATABASE_URL=your_postgresql_connection_string

REDIS_URL=your_redis_connection_string

BASE_URL=http://localhost:3000

FRONTEND_ORIGIN=http://localhost:5173

IP_SALT=your_secure_random_secret

TRUST_PROXY=false

RESEND_API_KEY=your_resend_api_key

RESEND_FROM=Cue <your_verified_sender_domain>
```

**Frontend environment variables**

```env
VITE_API_URL=http://localhost:3000/api

VITE_REDIRECT_BASE=http://localhost:3000
```

Never commit environment files or expose API keys in frontend code.

### 4. Run the backend

From the project root:

```bash
npm run dev
```

### 5. Run the frontend

Open another terminal:

```bash
cd frontend

npm run dev
```

The frontend should now be available at:

```text
http://localhost:5173
```

## Production Deployment

Cue is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| PostgreSQL | Neon |
| Redis | Upstash |
| Transactional Email | Resend |

Production environment variables must be configured separately in the respective hosting dashboards.

## Project Structure

```text
Cue-URL_Shortener/
│
├── backend/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── middleware/
│   ├── db/
│   ├── routes/
│   └── server.ts
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── ...
│
├── drizzle/
│   ├── meta/
│   └── ...
│
├── package.json
└── README.md
```

*Directory structure is abbreviated for readability.*

## Security Considerations

Cue incorporates several security measures:

- Passwords are hashed rather than stored in plaintext.
- Authentication is enforced by the backend.
- Session identifiers are stored in HTTP-only cookies.
- Sessions are managed server-side using Redis.
- Email ownership is verified before login.
- Verification and password-reset tokens are designed to be time-limited and single-use.
- Sensitive credentials are managed through environment variables.

## Future Improvements

Potential areas for further development:

- Advanced analytics and reporting.
- QR code generation for shortened links.
- Bulk URL creation.
- API access for external developers.
- Improved abuse prevention and rate limiting.
- More granular link access controls.
- Enhanced analytics filtering and export.

## Author

**Jefrin Binoy**

B.Tech Computer Science and Engineering student interested in backend engineering, distributed systems, and building practical software.

---

<p align="center">
  <strong>Built with curiosity and a focus on backend engineering.</strong>
</p>
