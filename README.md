# TECH WIZARD 2027 — Official Event Platform & Management System

**TECH WIZARD 2027** (*"Where Imagination Meets Innovation"*) is a full-stack magical event website and professional administrative management platform for **TECH WIZARD 2027**, hosted & organized by **LJ College of Computer Application (LJCCA)** and **AiRA Lab**, Ahmedabad, Gujarat, India (`18 January 2027 – 24 January 2027`, `Asia/Kolkata` IST).

*Website Designed & Developed by TL TECHNOLOGICS.*

---

## Key Features

### Experience A — Public Magical Website (`/`, `/register-project`, `/track`, `/tickets`)
- **Cinematic Loading Intro (`CinematicLoader`)**: Uses the original `public/media/tech-wizard-loader.mp4` asset (with `public/media/loader-poster.webp` fallback), plays once per session, respects `prefers-reduced-motion`, and never blocks site access.
- **Four Magical House Color Identities**: Distinct visual sections across Midnight Blue & Bronze, Burgundy & Gold, Emerald & Silver, and Golden Yellow & Charcoal.
- **Interactive Talking Sorting Hat**: Verified event Q&A backed by PostgreSQL schedule & settings, with optional ElevenLabs / OpenAI neural TTS and automatic browser Web Speech API fallback (user-initiated only, zero autoplay).
- **Multi-Step Project Registration (`/register-project` & `/track`)**: Participant registration, individual or team project submission with magic-byte validated thumbnail uploads in private storage, reference ID + tracking token, and resubmission on requested changes.
- **External Visitor Ticket System (`/tickets` & `/tickets/[ticketNumber]`)**: Generates antique-parchment digital invitations with unpredictable HMAC-signed opaque QR codes and downloadable PDF invitations (`pdf-lib`).

### Experience B — Professional Admin Dashboard (`/admin`)
- **Clean, Data-Oriented Interface**: Restrained dark navy & gold UI with zero decorative clutter.
- **Role-Based Access Control (RBAC)**: `SUPER_ADMIN`, `EVENT_ADMIN`, and `CHECKIN_STAFF` enforced across HTTP-only signed database sessions and API routes.
- **Project Approvals & WhatsApp Integration**: Approve/reject/request changes with full audit history and automatic Meta WhatsApp Business Cloud API confirmations (plus delivery logs, retry controls, and manual `wa.me` fallback).
- **QR Check-In Scanner (`/admin/check-in`)**: Live camera QR scanner (`jsqr`), manual Ticket ID & visitor search fallback, instant validation (`VALID TICKET`, `ALREADY CHECKED IN`, `INVALID TICKET`), and atomic duplicate check-in prevention.
- **Event & Settings Management (`/admin/events`)**: Manage event titles, descriptions, capacities, contact info, and social links, with Super-Admin-locked password confirmation for protected external access rules.

---

## Critical External Visitor Access Rule

External college students may visit **exclusively on 21 January 2027 and 22 January 2027** (Tech Gallery). This restriction is enforced simultaneously at:
1. **Frontend UI** (`/tickets` selector)
2. **Backend API** (`POST /api/visitors/register` + `src/lib/access-rules.ts`)
3. **Database Engine Level** (PostgreSQL triggers `trg_enforce_visitor_date` and `trg_enforce_ticket_date`)
4. **QR Check-In Validation** (`/api/admin/checkin/validate` & `/api/admin/checkin/record`)

---

## Quick Start

See [docs/SETUP_AND_DEPLOYMENT.md](./docs/SETUP_AND_DEPLOYMENT.md) for complete Database, Backend, Frontend, WhatsApp Cloud API, Super Admin bootstrap, and Production Deployment guides.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Generate Prisma client, apply migrations, and seed schedule/rules/settings
npm run db:generate
npm run db:migrate
npm run db:seed

# 4. Create the initial Super Admin securely (never hardcoded)
npm run admin:bootstrap

# 5. Start development server
npm run dev
```
