# Project EMPOWER — Community Outreach Doubt Resolution Portal
> **CSC-399 Community Outreach Initiative**  
> A mobile-first, privacy-by-design, anonymous Q&A platform connecting school students (classes 6–10) with university mentors.

---

## 🌟 Overview & Core Philosophy

**Project EMPOWER** provides school students with a safe, zero-barrier environment to ask questions about technology, cyber safety, AI, and STEM careers.

- **Zero-Barrier & Fully Anonymous**: Students scan a QR code from a poster or school computer lab and ask questions instantly. **No login, no email, no phone number, and no app installation required.**
- **Privacy by Design & Zero-PII**: No IP logging, no user agent tracking, and no personal data stored. Queries are tracked via opaque, human-friendly reference codes (e.g. `EMP-7821`).
- **Mobile-First UX**: Designed for viewport widths of 360px–430px with minimum 44×44px touch targets and bottom tab navigation.
- **Ultra-Lightweight**: First-load client JS bundle is **under 88 kB**, ensuring instant loading even over 3G/4G cellular connections.
- **Pragmatic Architecture (Zero Overengineering)**: Built for small-scale community projects (< 200 non-concurrent users) using an embedded, high-performance SQLite engine with Write-Ahead Logging (WAL).

---

## 👥 2-Tier Role-Based Access Control (RBAC)

### 1. Student / Public Portal (Zero-Auth / Anonymous)
1. **Doubt Submission**:
   - Selects a category: *Computer Basics, Cyber Safety, AI and ML, STEM Careers, School Subjects, Other*.
   - Chooses an optional display nickname (e.g., `StarCoder`, `Curious Student`).
   - Writes doubt in plain language.
2. **Confirmation & Reference Code**:
   - Generates unique reference code (e.g. `EMP-7821`).
   - One-tap "Copy Code" button with visual feedback.
   - Prominent prompt instructing students to save or screenshot the code.
3. **Doubt Tracking**:
   - Input field to look up real-time status: **"Under Review"**, **"Answered"**, or **"Needs Clarification"**.
   - **Local Device Cache**: Automatically stores recent reference codes in `localStorage` so students can re-check their doubts on their phone with a single tap.
4. **Public FAQ / Knowledge Base**:
   - Filterable, searchable feed of answered questions reviewed by mentors.
   - *Security invariant*: Unanswered, pending, or flagged queries are **never** shown in the public feed.

### 2. Admin & Mentor Panel (Protected)
1. **Credentials Authentication**:
   - Secure login generating HttpOnly JWT session cookies (`SameSite=Lax`).
   - Demo credentials:
     - **Username**: `admin` (or `mentor`)
     - **Password**: `empower2026!`
2. **Triage & Moderation Queue**:
   - Live queue filterable by status: *All, Pending Review, Answered, Clarification, Flagged*.
   - Keyword search across questions, handles, and reference codes.
   - Response dialog: Draft answers, mark as answered, or request student clarification.
   - Inappropriate-content flagging (soft-deletes from public view).
3. **Outreach Analytics Dashboard**:
   - Real-time metrics: Total doubts, resolution rate (%), average turnaround time (hours), category distribution breakdown.

---

## 🏗️ Technology Architecture

```
[ Client UI (Mobile-First React / Next.js App Router / Tailwind) ]
                            │
                            ▼ (REST API Endpoints)
[ Route Handlers: /api/doubts, /api/faqs, /api/admin/* ]
                            │
                            ▼
[ Role Middleware: verifySessionToken (JWT HttpOnly cookie) ]
                            │
                            ▼
[ Domain Services: Sanitizer (XSS), RefCode Generator (EMP-####) ]
                            │
                            ▼
[ Data Access: SQLite (better-sqlite3 in WAL Mode) — Single file: empower.db ]
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js v18+ (tested up to Node.js v24)
- npm v9+

### 1. Installation
```bash
# Clone the repository
git clone <repo-url>
cd CORE_portal

# Install dependencies
npm install
```

### 2. Database Initialization & Seeding
```bash
# Pre-populates default categories, mentor accounts, and sample outreach doubts
npm run db:seed
```

### 3. Start Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser (or use mobile responsive mode).

### 4. Run Automated Verification Test Suite
```bash
node scripts/test-suite.js
```

---

## 🚢 Deployment Guide (Recommended Platforms)

Because Project EMPOWER is tailored for small-scale community outreach (< 200 users) and utilizes SQLite in WAL mode, deployment is simple, low-cost (or free), and requires no external database provisioning.

### Option A: Render (Recommended - Free Web Service)
1. Push this repository to GitHub.
2. Sign in to [Render.com](https://render.com) and click **New → Web Service**.
3. Select your GitHub repository.
4. Set the following settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build && npm run db:seed`
   - **Start Command**: `npm start`
5. Under **Disks**, add a persistent disk mounted at `/app` if you want database persistence across redeploys.
6. Click **Deploy Web Service**!

---

### Option B: Railway (1-Click Deployment)
1. Go to [Railway.app](https://railway.app) and create a **New Project → Deploy from GitHub repo**.
2. Railway detects Next.js automatically.
3. Under **Settings → Volume**, attach a persistent volume to preserve `empower.db`.
4. Add environment variable:
   - `JWT_SECRET`: `<any-strong-random-string>`

---

### Option C: Fly.io (Fast Worldwide Edge)
1. Install Fly CLI: `curl -L https://fly.io/install.sh | sh`
2. Run in the project directory:
   ```bash
   fly launch
   fly volumes create empower_data --size 1
   fly deploy
   ```

---

### Option D: Docker / Self-Hosted (School Lab or Local Server)
A pre-configured [`Dockerfile`](Dockerfile) and [`docker-compose.yml`](docker-compose.yml) are included:

```bash
# Build and run with persistent storage
docker compose up -d --build
```
The application will be live at `http://localhost:3000`.

---

## 🛡️ Security & Privacy Invariants

| Security Control | Implementation |
|---|---|
| **Zero-PII** | No IP logging, no student cookies, no user agent storage, no phone/email inputs. |
| **XSS Prevention** | User input stripped of HTML tags, script injection, and `javascript:` protocols before database storage and rendering. |
| **RBAC Enforcement** | Dual-tier role verification (`student` public vs `mentor`/`admin` session JWT). |
| **Opaque Tracking** | Collision-resistant random code generation (`EMP-` + 4 unambiguous digits). |
| **Public Feed Protection** | SQL queries for `/api/faqs` strictly enforce `status = 'answered'` and exclude flagged content. |

---

## 📜 Academic Attribution
- **Course**: CSC-399 Community Outreach
- **Project**: Project EMPOWER (Anonymous Student Tech & Career Doubt Resolution)
- **Target Audience**: School students (classes 6–10)
