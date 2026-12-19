

# Cue

### A URL Shortening Platform with Link Management, Access Controls & Analytics

\<p align="center">   \<a href="[https://cue-frontend-sigma.vercel.app/](https://cue-frontend-sigma.vercel.app/)">\<strong>Live Application ↗\</strong>\</a>   \&nbsp; · \&nbsp;   \<a href="[https://github.com/jefrinbinoy/Cue-URL_Shortener](https://github.com/jefrinbinoy/Cue-URL_Shortener)">\<strong>GitHub Repository\</strong>\</a> \</p>

Cue is a full-stack URL shortening platform that combines link management, configurable access controls, and traffic analytics in a single dashboard.

Rather than stopping at generating short URLs, Cue provides infrastructure for managing links throughout their lifecycle — from creation and expiration to monitoring click activity and understanding traffic sources.

---

## Screenshots

### Dashboard

Get an overview of link activity, total clicks, unique visitors, and recent shortened URLs.
<img width="1905" height="915" alt="Screenshot 2026-12-20 012103" src="https://github.com/user-attachments/assets/0bd2c75e-2d66-471d-94b6-bccf75b23030" />



### Link Management

Create shortened URLs with optional custom slugs and expiration dates. Manage existing links and access additional configuration options.
<img width="1917" height="922" alt="Screenshot 2026-12-20 012140" src="https://github.com/user-attachments/assets/82a38fad-a297-4bfb-9125-9eb7220f704d" />



### Link Creation

Configure destination URLs, custom slugs, expiration settings, password protection, custom domains, and routing rules.
<img width="1912" height="912" alt="Screenshot 2026-12-20 012154" src="https://github.com/user-attachments/assets/a41af911-08c2-49af-8f0b-51f044149537" />



### Analytics

Monitor link performance through click statistics, unique visitor counts, and time-based traffic visualisations.
<img width="1897" height="917" alt="Screenshot 2026-12-20 012352" src="https://github.com/user-attachments/assets/73faf707-436a-4c65-ae7e-0a8178fb9bc3" />



### Traffic Breakdown

Understand where traffic comes from through geographic, browser, device, operating-system, and referrer breakdowns.
<img width="1503" height="625" alt="Screenshot 2026-12-20 012403" src="https://github.com/user-attachments/assets/730acaa7-6d1b-41ba-8a21-ba8494a7769a" />



---

## Features

### Link Management

- Generate unique shortened URLs.
- Create custom URL slugs.
- Set expiration dates for shortened links.
- Filter links by status and search by slug or destination.
- Copy, open, inspect, and delete shortened links.
- Manage links from a centralised dashboard.

### Access Control & Routing

- Password-protected shortened links.
- Custom domain management.
- Configurable geographic and device-based routing rules.

### Analytics & Monitoring

- Track total clicks and unique visitors.
- Visualise click traffic over time.
- Analyse traffic by country.
- Identify referring sources.
- Examine browser, device, and operating-system distributions.
- View analytics for individual shortened links.

### Authentication & Account Security

- User registration and login.
- Email verification.
- Password reset through email.
- Password strength validation.
- Bcrypt-based password hashing.
- HTTP-only cookie-based authentication.
- Redis-backed server-side sessions.
- Session invalidation on logout.

---

## Technology Stack

| Component                 | Technologies                    |
| ------------------------- | ------------------------------- |
| Frontend                  | React, TypeScript, Vite         |
| Backend                   | Node.js, Express.js, TypeScript |
| Database                  | PostgreSQL                      |
| ORM                       | Drizzle ORM                     |
| Session Storage & Caching | Redis                           |
| Email Delivery            | Resend                          |
| Password Hashing          | bcrypt                          |
| Frontend Deployment       | Vercel                          |
| Backend Deployment        | Render                          |
| Database Hosting          | Neon                            |
| Redis Hosting             | Upstash                         |

---

## System Architecture

Cue uses a decoupled frontend/backend architecture. The frontend communicates with the backend through REST APIs, while PostgreSQL and Redis handle persistent data and session storage.

```text
                    Client
                      |
                      v
              React + TypeScript
                      |
                  REST API
                      |
                      v
              Express Backend
                      |
          +-----------+-----------+
          |           |           |
          v           v           v
      PostgreSQL    Redis       Resend
       (Neon)      (Upstash)    (Email)
          |           |
          v           v
      Persistent   Session
        Data       Management
```

### Engineering Decisions

**PostgreSQL — Persistent storage**

PostgreSQL stores user accounts, shortened URLs, custom domains, click events, and aggregated analytics.

**Redis — Session management**

Redis stores server-side session data with expiration. The browser receives an HTTP-only cookie containing the session identifier, while session validation happens on the backend.

**Drizzle ORM — Database access**

Drizzle provides strongly typed database queries and schema definitions, keeping database operations integrated with the TypeScript backend.

**Resend — Transactional email**

Resend handles account verification and password-reset emails.

**Independent deployment**

The frontend and backend are deployed independently, allowing each application layer to be built and deployed separately.

---

## Project Structure

```text
Cue-URL_Shortener/
│
├── backend/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── middleware/
│   ├── routes/
│   ├── db/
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
│   └── ...
│
├── package.json
└── README.md
```

*The structure above is abbreviated; individual folders may contain additional modules.*

---

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL database
- Redis instance
- Resend account and API key

### 1. Clone the repository

```bash
git clone https://github.com/jefrinbinoy/Cue-URL_Shortener.git

cd Cue-URL_Shortener
```

### 2. Install dependencies

Install backend dependencies from the project root:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

### 3. Configure environment variables

Create the backend environment file and configure:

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
RESEND_FROM=Cue <your_verified_sender>
```

Create the frontend environment file:

```env
VITE_API_URL=http://localhost:3000/api
VITE_REDIRECT_BASE=http://localhost:3000
```

Do not commit `.env` files or expose backend secrets through frontend environment variables.

### 4. Start the backend

From the project root:

```bash
npm run dev
```

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

---

## Deployment

Cue is deployed using independently hosted services.

| Service              | Platform |
| -------------------- | -------- |
| Frontend             | Vercel   |
| Backend API          | Render   |
| PostgreSQL           | Neon     |
| Redis                | Upstash  |
| Transactional Emails | Resend   |

Production deployments require the appropriate environment variables to be configured in each hosting platform.

---

## Security Considerations

- Passwords are hashed using bcrypt.
- Authentication and authorisation are enforced by the backend.
- Session identifiers are stored in HTTP-only cookies.
- Server-side sessions are maintained in Redis.
- Email verification is required for account authentication.
- Password-reset and verification workflows use transactional email.
- Sensitive configuration is supplied through environment variables.

---

## Future Improvements

Potential areas for further development:

- Public developer API and API key management.
- QR code generation for shortened URLs.
- Advanced analytics filtering and export.
- Bulk URL creation and management.
- Improved abuse prevention and rate limiting.
- More granular access controls and routing options.

---

## Author

**Jefrin Binoy**

B.Tech Computer Science and Engineering

Interested in backend engineering, system design, and building practical software.

---

\<p align="center">
&#x20; \<strong>Built with TypeScript, PostgreSQL, Redis, and a focus on backend engineering.\</strong>
\</p>
