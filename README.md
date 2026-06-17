# MENTIX-Hub — System Architecture Report

> A Platform for Project Sharing, Mentorship, and Collaboration  
> **MENTIX** = **Mentor** + **Interaction** + **Exchange**

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [System Architecture](#3-system-architecture)
4. [Backend Architecture](#4-backend-architecture)
5. [Frontend Architecture](#5-frontend-architecture)
6. [Database Design](#6-database-design)
7. [API Routes](#7-api-routes)
8. [Authentication & Security](#8-authentication--security)
9. [File Structure](#9-file-structure)
10. [Getting Started](#10-getting-started)

---

## 1. Project Overview

MENTIX-Hub is a full-stack web platform that connects students and mentors in an academic environment. The platform provides:

- **Project Sharing** — Students upload and showcase academic projects
- **Mentorship** — Students request written guidance from expert mentors
- **Collaboration** — Users connect to collaborate on shared research interests
- **Admin Panel** — Role-based management for Super Admin, Dev Admin, and Moderators

### User Roles

| Role | Description |
|---|---|
| Student | Browse, upload projects, request mentorship & collaboration |
| Mentor | Share projects, respond to mentorship requests with written guidance |
| Moderator | Review reports, approve mentor promotions |
| Dev Admin | Monitor system health, run backups, view database |
| Super Admin | Full platform control — users, content, backups, audit logs, settings |

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7 |
| **HTTP Client** | Axios |
| **Backend** | Node.js (ESM), Express.js |
| **Database** | MySQL 8 |
| **Authentication** | JWT (Access + Refresh tokens) |
| **Password Security** | bcrypt (12 salt rounds) |
| **Email / OTP** | Nodemailer |
| **File Uploads** | Multer (disk storage) |
| **Logging** | Winston |
| **Validation** | Joi |
| **Rate Limiting** | express-rate-limit |

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│              React 19 + Vite + Tailwind CSS                  │
│                                                              │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│   │  Auth    │  │Dashboard │  │Mentorship│  │  Collab  │  │
│   │  Pages   │  │& Projects│  │  Pages   │  │  Pages   │  │
│   └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                              │
│   ┌─────────────────────────────────────────────────────┐   │
│   │           API Service Layer (Axios)                 │   │
│   │  auth.js | projects.js | mentorship.js | collab.js  │   │
│   └─────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP/REST (JSON)
                          │ Bearer Token (JWT)
┌─────────────────────────▼───────────────────────────────────┐
│                       API LAYER                              │
│              Node.js + Express.js (ESM)                      │
│                                                              │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│   │  Routes  │  │Middleware│  │Controllers│  │  Utils   │  │
│   │ (12 files)│ │auth/valid│  │(12 files)│  │jwt/bcrypt│  │
│   └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                              │
│   ┌─────────────────────────────────────────────────────┐   │
│   │           Repository Layer (14 files)               │   │
│   │  Raw SQL queries — parameterized, no ORM            │   │
│   └─────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                     DATA LAYER                               │
│                  MySQL 8 (18 Tables)                         │
│                                                              │
│   3 DB connection pools:                                     │
│   • userDB  — limited read/write (app queries)              │
│   • devDB   — dev/admin queries (multipleStatements)        │
│   • rootDB  — destructive ops & role changes                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Backend Architecture

### Layered Architecture Pattern

```
Request → Routes → Middleware → Controllers → Repositories → MySQL
                                                ↑
                                            Utils (jwt, bcrypt, email, otp)
```

### Layer Responsibilities

| Layer | Responsibility |
|---|---|
| **Routes** | Define HTTP endpoints, apply middleware chains |
| **Middleware** | Auth, authorization, validation, rate limiting, file upload, audit log |
| **Controllers** | Business logic — orchestrate repositories and return responses |
| **Repositories** | Raw parameterized SQL queries, one file per database entity |
| **Utils** | JWT signing/verification, bcrypt hashing, email/OTP sending, pagination, response helpers |

### Middleware Stack

```
generalLimiter         → 100 req/min global rate limit
loginLimiter           → 5 req/min on login endpoint
authenticate           → Verify JWT, check token_version, load user
authorize(...roles)    → Role-based access guard
validate(schema)       → Joi schema validation, strip unknown fields
auditLog(actionType)   → Record admin actions to audit_logs table
uploadAvatar           → Multer: avatar images (5MB, images only)
uploadProjectImage     → Multer: project thumbnails (10MB, up to 10)
uploadProjectFile      → Multer: ZIP/PDF/RAR bundles (50MB)
errorHandler           → Global error handler, safe messages in production
```

### Background Jobs

| Job | Frequency | Purpose |
|---|---|---|
| `backupScheduler` | Configurable (daily default) | Automated MySQL backups |
| `cleanupOTPs` | Periodic | Delete expired OTP records |
| `cleanupTokens` | Periodic | Delete expired refresh tokens |

### Security Features

- **JWT token rotation** — Access token (15m) + Refresh token (7d)
- **token_version** field — Increment on password change or logout-all to invalidate all issued JWTs
- **3-tier DB access** — `userDB` / `devDB` / `rootDB` privilege separation
- **bcrypt** — 12 salt rounds for password hashing
- **Rate limiting** — Login brute-force protection
- **Helmet** — HTTP security headers
- **Input validation** — Joi schemas on all write endpoints
- **Soft delete for comments** — Tombstone approach preserves thread structure

---

## 5. Frontend Architecture

### Component & Page Structure

```
src/
├── api/                    # Axios service layer
│   ├── client.js           # Axios instance, interceptors, token attachment
│   ├── auth.js             # register, login, logout, verify, forgot, reset
│   ├── projects.js         # CRUD, heart, favorite, comments
│   ├── mentorship.js       # send, incoming, outgoing, respond
│   ├── collaboration.js    # send, incoming, outgoing, respond
│   └── users.js            # profile, update, avatar, favorites
│
├── context/
│   ├── AuthContext.jsx     # Global user state, login/logout actions
│   └── ToastContext.jsx    # Global toast notification system
│
├── routes/
│   ├── AppRouter.jsx       # All routes defined in one place
│   └── PrivateRoute.jsx    # Redirect to /login if not authenticated
│
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx      # Top navigation with search, inbox, avatar dropdown
│   │   ├── Footer.jsx      # Site footer with links
│   │   └── PageLayout.jsx  # Wrapper: Navbar + content + Footer
│   ├── ui/
│   │   ├── Button.jsx      # primary, outline, ghost, danger, success variants
│   │   ├── Input.jsx       # With label, icon, error message
│   │   ├── Textarea.jsx    # With label, error message
│   │   ├── Badge.jsx       # accepted/pending/rejected/mentor/student
│   │   ├── Avatar.jsx      # Image or generated initials fallback
│   │   ├── Spinner.jsx     # SVG animated loading indicator
│   │   └── EmptyState.jsx  # Empty list placeholder with icon + action
│   └── project/
│       ├── ProjectCard.jsx         # Project grid card with heart/bookmark
│       └── ProjectCardSkeleton.jsx # Shimmer loading placeholder
│
├── pages/
│   ├── auth/               # Login, Register, VerifyOTP, ForgotPassword, ResetPassword
│   ├── dashboard/          # Student Showcase with filters + grid + pagination
│   ├── project/            # ProjectDetailPage, UploadProjectPage
│   ├── profile/            # ProfilePage (Uploaded + Saved tabs, avatar upload)
│   ├── mentorship/         # Request, Detail, Respond (mentor), GuidanceDetail
│   ├── collaboration/      # Request, Detail, Accept, ReplyDetail
│   ├── inbox/              # InboxPage (My Request + My Reply tabs)
│   └── success/            # SuccessPage (after sending requests)
│
└── utils/
    ├── formatDate.js       # formatDate, timeAgo, formatNumber
    └── constants.js        # CATEGORIES, YEAR_LEVELS, CONTACT_PLATFORMS, etc.
```

### State Management

| State | Location | Scope |
|---|---|---|
| Authenticated user | `AuthContext` | Global |
| Toast notifications | `ToastContext` | Global |
| Page data (projects, requests) | Local `useState` + `useEffect` | Component |
| Form state | Local `useState` | Component |

### Null Safety Pattern

Every API call is wrapped with null safety so pages never crash when the backend is unavailable:

```js
// Example pattern used throughout
getProjects(params)
  .then((res) => setProjects(res.data?.data ?? []))
  .catch(() => setProjects([]))
  .finally(() => setLoading(false));
```

All data access uses optional chaining: `project?.title`, `user?.avatar_url`, `res.data?.data?.id`

---

## 6. Database Design

### Entity Relationship Summary

```
users ──────┬──── projects ──── hearts
            │                └── favorites
            │                └── comments (self-referential, nested)
            │
            ├──── refresh_tokens
            ├──── email_verifications (OTP)
            │
            ├──── mentorship_requests (student → mentor)
            ├──── collaboration_requests (user → user)
            │
            ├──── reports ──── report_responses
            │              └── report_history
            │
            ├──── promotion_queue ──── mentor_requirements
            │
            ├──── audit_logs
            │
            └──── backup_history ──── backup_logs
                               └── backup_schedule
```

### All 18 Tables

| # | Table | Purpose |
|---|---|---|
| 1 | `users` | Accounts with roles (student/mentor/moderator/dev_admin/super_admin) |
| 2 | `refresh_tokens` | JWT refresh token rotation |
| 3 | `email_verifications` | OTP codes for email verify + password reset |
| 4 | `projects` | Project posts with JSON tags, external links, file storage |
| 5 | `comments` | Nested replies, soft-delete with `[deleted]` tombstone |
| 6 | `hearts` | Public likes — composite PK prevents duplicates |
| 7 | `favorites` | Private bookmarks — composite PK prevents duplicates |
| 8 | `mentorship_requests` | Student→mentor guidance requests with JSON response |
| 9 | `collaboration_requests` | User→user collaboration with JSON response |
| 10 | `reports` | Project violation reports with priority tracking |
| 11 | `report_responses` | Moderator actions on reports |
| 12 | `report_history` | Archived resolved/dismissed reports |
| 13 | `promotion_queue` | Students awaiting mentor promotion review |
| 14 | `mentor_requirements` | Configurable thresholds (min projects, hearts, age, comments) |
| 15 | `audit_logs` | Immutable record of all admin actions |
| 16 | `backup_history` | Backup operation records |
| 17 | `backup_schedule` | Cron config (frequency/time/retention) |
| 18 | `backup_logs` | Per-backup operation log lines |

### Key Design Decisions

- **FULLTEXT index** on `projects(title, description)` for fast search
- **JSON columns** for `tags`, `external_links`, `mentor_response`, `requirements_met`
- **Composite PKs** on `hearts(user_id, project_id)` and `favorites(user_id, project_id)` — no duplicates at DB level
- **Soft delete** on `comments` — sets `is_deleted=TRUE` and `content='[deleted]'` when replies exist
- **token_version** on `users` — increment to invalidate all JWT tokens for a user
- **3 MySQL users** with least-privilege: `mentix_user` (app), `mentix_dev` (admin reads), `root` (destructive ops)

---

## 7. API Routes

### Public Routes
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/verify-email
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/projects
GET    /api/projects/:id
```

### Authenticated Routes (Student & Mentor)
```
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/users/me
PUT    /api/users/me
POST   /api/upload/avatar
POST   /api/projects
PUT    /api/projects/:id
DELETE /api/projects/:id
POST   /api/upload/project-image/:id
POST   /api/upload/project-file/:id
POST   /api/projects/:id/heart
POST   /api/projects/:id/favorite
GET    /api/projects/:id/comments
POST   /api/projects/:id/comments
POST   /api/comments/:id/reply
POST   /api/mentorship/requests
GET    /api/mentorship/requests/incoming
GET    /api/mentorship/requests/outgoing
GET    /api/mentorship/requests/:id
POST   /api/mentorship/requests/:id/respond
POST   /api/collaboration/requests
GET    /api/collaboration/requests/incoming
GET    /api/collaboration/requests/outgoing
GET    /api/collaboration/requests/:id
POST   /api/collaboration/requests/:id/respond
```

### Admin Routes
```
GET    /api/admin/users
GET    /api/admin/users/:id
PATCH  /api/admin/users/:id/role
PATCH  /api/admin/users/:id/status
DELETE /api/admin/users/:id
GET    /api/admin/reports
GET    /api/admin/reports/:id
POST   /api/admin/reports/:id/assign
POST   /api/admin/reports/:id/respond
GET    /api/admin/reports/stats
GET    /api/admin/promotions
POST   /api/admin/promotions/:id/approve
POST   /api/admin/promotions/:id/reject
GET    /api/admin/promotions/requirements
POST   /api/admin/promotions/requirements
PATCH  /api/admin/promotions/requirements/:id
DELETE /api/admin/promotions/requirements/:id
GET    /api/admin/audit-logs
GET    /api/admin/audit-logs/export
GET    /api/admin/backups
POST   /api/admin/backups
POST   /api/admin/backups/:id/restore
DELETE /api/admin/backups/:id
GET    /api/admin/backup-schedule
PATCH  /api/admin/backup-schedule
GET    /api/admin/metrics
```

---

## 8. Authentication & Security

### Auth Flow

```
Register → Send OTP email → Verify OTP → Account active
Login    → Return accessToken (15m) + refreshToken (7d)
           Store accessToken in localStorage
           Attach as: Authorization: Bearer <token>
Logout   → Delete refreshToken from DB, clear localStorage
Refresh  → POST /auth/refresh → new accessToken
```

### Token Invalidation

Every user has a `token_version` integer in the database.

- On **password change** → `token_version++`
- On **logout all devices** → `token_version++`
- On every request → `authenticate` middleware checks `token.version === user.token_version`
- If mismatch → 401 Unauthorized (all old tokens instantly invalid)

### Password Reset Flow

```
1. POST /auth/forgot-password  → Generate 6-digit OTP, send via email (expires 15min)
2. User enters OTP on frontend
3. POST /auth/reset-password   → Validate OTP, update password_hash, increment token_version
```

### Role-Based Authorization

```js
// Example: only mentors and admins can access
router.post('/respond', authenticate, authorize('mentor', 'super_admin'), handler);
```

### Admin Panel — 3 Role Views

| View | Theme | Capabilities |
|---|---|---|
| Super Admin | Purple | Full control: users, reports, backups, audit logs, settings |
| Dev Admin | Blue | System health, backups (no restore), database tools, view-only |
| Moderator | Amber | Review reports, promote users to mentor, own action history |

---

## 9. File Structure

```
MENTIX_Hub/
├── back/                          # Node.js + Express backend
│   ├── src/
│   │   ├── config/env.js          # Environment variable validation
│   │   ├── db/
│   │   │   ├── pool.js            # 3 MySQL connection pools
│   │   │   ├── query.js           # user(), dev(), root() query helpers
│   │   │   ├── transaction.js     # Generic transaction wrapper
│   │   │   ├── schema.sql         # Complete DB schema (18 tables)
│   │   │   └── setup-users.sql    # MySQL user privilege setup
│   │   ├── middleware/
│   │   │   ├── authenticate.js    # JWT verification + user loading
│   │   │   ├── authorize.js       # Role-based guard factory
│   │   │   ├── validate.js        # Joi schema validation
│   │   │   ├── errorHandler.js    # Global error handler
│   │   │   ├── rateLimiter.js     # General + login rate limits
│   │   │   ├── upload.js          # Multer file upload configs
│   │   │   └── auditLog.js        # Admin action recorder
│   │   ├── repositories/          # 14 files — raw SQL per entity
│   │   ├── controllers/           # 12 files — business logic (to be filled)
│   │   ├── routes/                # 12 files — HTTP route definitions (to be filled)
│   │   ├── jobs/                  # backupScheduler, cleanupOTPs, cleanupTokens
│   │   ├── utils/
│   │   │   ├── jwt.js             # Sign & verify access/refresh tokens
│   │   │   ├── hash.js            # bcrypt hash & compare
│   │   │   ├── email.js           # Nodemailer OTP emails
│   │   │   ├── otpGenerator.js    # 6-digit numeric OTP
│   │   │   ├── AppError.js        # Custom operational error class
│   │   │   ├── catchAsync.js      # Async error wrapper
│   │   │   ├── response.js        # success(), created(), paginated(), error()
│   │   │   ├── pagination.js      # getPagination(query) helper
│   │   │   ├── validators.js      # Joi schemas: register, login, OTP, password
│   │   │   └── logger.js          # Winston logger (file + console)
│   │   └── server.js              # Express app entry point
│   ├── backups/                   # Database backup files
│   └── .env.example               # Required environment variables
│
└── front/                         # React + Vite frontend
    ├── src/
    │   ├── api/                   # Axios service layer (6 files)
    │   ├── context/               # AuthContext, ToastContext
    │   ├── routes/                # AppRouter, PrivateRoute
    │   ├── components/
    │   │   ├── layout/            # Navbar, Footer, PageLayout
    │   │   ├── ui/                # Button, Input, Textarea, Badge, Avatar, Spinner, EmptyState
    │   │   └── project/           # ProjectCard, ProjectCardSkeleton
    │   ├── pages/
    │   │   ├── auth/              # 5 pages
    │   │   ├── dashboard/         # 1 page
    │   │   ├── project/           # 2 pages
    │   │   ├── profile/           # 1 page
    │   │   ├── mentorship/        # 4 pages
    │   │   ├── collaboration/     # 4 pages
    │   │   ├── inbox/             # 1 page
    │   │   └── success/           # 1 page
    │   ├── utils/                 # formatDate.js, constants.js
    │   ├── App.jsx                # Root component with providers
    │   ├── main.jsx               # React DOM entry point
    │   └── index.css              # Tailwind + custom design system
    └── vite.config.js

```

---

## 10. Getting Started

### Prerequisites

- Node.js 18+
- MySQL 8+
- npm

### Backend Setup

```bash
cd back

# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Fill in .env values:
#    DB_HOST, DB_NAME, DB credentials, JWT secrets, SMTP config

# 4. Create database and tables
mysql -u root -p < src/db/schema.sql
mysql -u root -p < src/db/setup-users.sql

# 5. Start development server
npm run dev
# Runs on http://localhost:3000
```

### Frontend Setup

```bash
cd front

# 1. Install dependencies
npm install

# 2. (Optional) Create .env.local for custom API URL
echo "VITE_API_URL=http://localhost:3000/api" > .env.local
echo "VITE_UPLOADS_URL=http://localhost:3000/uploads" >> .env.local

# 3. Start development server
npm run dev
# Runs on http://localhost:5173
```

### Environment Variables (Backend)

```env
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=mentix_hub
DB_USER_USER=mentix_user
DB_USER_PASS=your_password
DB_DEV_USER=mentix_dev
DB_DEV_PASS=your_password
DB_ROOT_USER=root
DB_ROOT_PASS=your_password

# JWT
JWT_ACCESS_SECRET=your_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# SMTP (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@mentixhub.com

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads
```

---

## Design Principles

| Principle | Implementation |
|---|---|
| **Null safety** | All API calls use `.catch(() => null/[])`, all data access uses `?.` |
| **Least privilege** | 3 DB users — app can't run root operations |
| **Separation of concerns** | Routes → Controllers → Repositories → DB |
| **No ORM** | Raw parameterized SQL for full control and performance |
| **Token invalidation** | `token_version` pattern invalidates all sessions instantly |
| **Soft deletes** | Comments use tombstone pattern to preserve thread structure |
| **Consistent responses** | All API responses: `{ success, message, data, pagination? }` |
| **Error handling** | Operational errors surfaced, programming errors hidden in production |

---

*© 2024 MENTIX-Hub. Modern Academic Collaboration.*

---

## 11. UI Testing Without Backend (Mock Mode)

Since the backend controllers and routes are not yet wired up, the frontend includes a **mock user mode** that lets you bypass login and test all pages immediately.

### How to Enable Mock Mode

The `.env.local` file in the `front/` folder controls this:

```env
# front/.env.local
VITE_DEV_MOCK=true
VITE_API_URL=http://localhost:3000/api
VITE_UPLOADS_URL=http://localhost:3000/uploads
```

When `VITE_DEV_MOCK=true`, the app automatically logs you in as a mock user:

| Field | Value |
|---|---|
| Name | Jordan Lee |
| Role | student |
| Year | 2nd Year |
| Email | dev@mentixhub.com |

No login form needed — you land directly on the Dashboard.

### Run the Frontend

```bash
cd front
npm run dev
```

Open your browser at **http://localhost:5173**

### Pages You Can Test Right Now

| Page | URL |
|---|---|
| Dashboard (Student Showcase) | http://localhost:5173/dashboard |
| Upload Project | http://localhost:5173/upload |
| Profile Page | http://localhost:5173/profile/1 |
| Request Mentorship | http://localhost:5173/mentorship/request |
| Request Collaboration | http://localhost:5173/collaboration/request |
| Inbox (My Requests) | http://localhost:5173/inbox |
| Login Page (UI only) | http://localhost:5173/login |
| Register Page (UI only) | http://localhost:5173/register |
| Forgot Password | http://localhost:5173/forgot-password |
| Reset Password | http://localhost:5173/reset-password |
| Success Page | http://localhost:5173/success |

> **Note:** Pages that fetch data (Dashboard, Profile, Inbox) will show **empty states** or **loading spinners** since the API is not responding yet. This is expected — all pages are null-safe and will not crash.

### Switch to Real Backend

When your friend finishes the backend, simply update `.env.local`:

```env
VITE_DEV_MOCK=false
```

Then restart the dev server:

```bash
# Stop current server (Ctrl+C), then:
npm run dev
```

Everything switches to real API calls automatically — no code changes needed.

### Run Both Frontend + Backend Together

Open **two terminals**:

**Terminal 1 — Frontend**
```bash
cd /Users/mac/MENTIX_Hub/front
npm run dev
# → http://localhost:5173
```

**Terminal 2 — Backend**
```bash
cd /Users/mac/MENTIX_Hub/back
npm run dev
# → http://localhost:3000
```

---

*© 2024 MENTIX-Hub. Modern Academic Collaboration.*
