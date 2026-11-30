# TECH WIZARD 2027 — Setup, Configuration & Deployment Guide

## 1. Environment Variables (`.env.example`)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Generate two strong random 64-char hex secrets for `SESSION_SECRET` and `QR_SIGNING_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 2. Database Setup (Supabase PostgreSQL + Prisma)
1. Create a project on [Supabase](https://supabase.com/) and open **Project Settings -> Database -> Connect**.
2. Set `DATABASE_URL` (Transaction Pooler, port `6543`) and `DIRECT_URL` (Session Pooler or Direct Connection, port `5432`) in `.env`:
   ```env
   DATABASE_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_DB_PASSWORD@aws-0-YOUR_REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&sslmode=require"
   DIRECT_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_DB_PASSWORD@aws-0-YOUR_REGION.pooler.supabase.com:5432/postgres?sslmode=require"
   ```
   > For local PostgreSQL instead of Supabase, set `DATABASE_URL` (and optionally `DIRECT_URL`) to your local `postgresql://...` connection string.
3. Generate the Prisma Client, apply migrations to Supabase, and execute the seed script (which also installs PostgreSQL triggers enforcing the 21 & 22 January visitor policy):
   ```bash
   npm run db:generate
   npm run db:deploy
   npm run db:seed
   ```

---

## 3. Admin Account Setup Guide (First Super Admin)
No admin credentials are hardcoded in source code. Create your first `SUPER_ADMIN` using:
```bash
npm run admin:bootstrap
```
Or pass parameters non-interactively:
```bash
npx tsx scripts/create-super-admin.ts --name "Organizer Name" --email "admin@yourdomain.edu" --password "YourStrongPassword123!"
```
Once logged in at `/admin/login`, the Super Admin can create `EVENT_ADMIN` and `CHECKIN_STAFF` accounts under **Staff & Roles** (`/admin/staff`).

---

## 4. Backend & Frontend Startup Instructions
Both the Next.js App Router frontend and backend REST APIs run together in a single unified server:

### Development
```bash
npm run dev
```
Open `http://localhost:3000` (Public Site) and `http://localhost:3000/admin/login` (Admin Portal).

### Production Build & Start
```bash
npm run build
npm run start
```

---

## 5. WhatsApp Business Cloud API Configuration Guide
To enable automatic WhatsApp project approval confirmations and visitor ticket notifications:
1. Create a Meta Developer App with the **WhatsApp** product enabled.
2. Obtain your **Phone Number ID** and a permanent **System User Access Token**.
3. Create and get approval for a Meta Utility Message Template named `tech_wizard_project_approval` with 3 body parameters (`{{1}}` Participant Name, `{{2}}` Project Name, `{{3}}` Approved Showcase Date):
   ```text
   Congratulations, {{1}}!

   Your project '{{2}}' has been approved for Tech Wizard 2027, hosted & organized by LJCCA and AiRA Lab.

   Your participation is confirmed for Tech Gallery on {{3}} at LJ College of Computer Application (LJCCA).

   We are excited to have you showcase your innovation!

   — Team Tech Wizard
   LJCCA | AiRA Lab
   ```
4. Set these variables in `.env`:
   ```env
   WHATSAPP_API_VERSION="v21.0"
   WHATSAPP_PHONE_NUMBER_ID="your-phone-number-id"
   WHATSAPP_ACCESS_TOKEN="your-permanent-token"
   WHATSAPP_APPROVAL_TEMPLATE_NAME="tech_wizard_project_approval"
   WHATSAPP_TICKET_TEMPLATE_NAME="tech_wizard_visitor_ticket"
   WHATSAPP_TEMPLATE_LANGUAGE="en"
   ```
5. **Resilience Guarantee**: If WhatsApp credentials are absent or the Meta API returns an error, project approvals **still succeed**, logs are flagged in `/admin/whatsapp`, notifications alert admins, and both **Retry API** and **Manual WhatsApp (`wa.me`)** buttons are immediately available.

---

## 6. Optional Email & Natural Voice TTS Configuration
- **SMTP Email** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`): Sends digital visitor passes with attached PDF invitations upon registration.
- **Natural Voice TTS** (`ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID`, or `OPENAI_API_KEY`): Powers `/api/hat/speak` for neural MP3 narration; gracefully falls back to browser Web Speech API when unconfigured.

---

## 7. Production Deployment Checklist
1. Provision managed PostgreSQL (e.g. RDS, Neon, Supabase, or self-hosted PostgreSQL with SSL) and set `DATABASE_URL`.
2. Mount persistent disk storage at `UPLOAD_STORAGE_DIR` (e.g. `/var/data/tech-wizard-uploads`) so uploaded project thumbnails persist across deployments.
3. Run `npx prisma migrate deploy` and `npm run db:seed` during release.
4. Set `NODE_ENV=production`, `APP_URL=https://your-domain.com`, strong `SESSION_SECRET`, and `QR_SIGNING_SECRET`.
5. Serve behind HTTPS (TLS) so `Secure` HTTP-only admin cookies and mobile camera QR scanning (`getUserMedia`) operate properly.
6. Run `npm run test:api` against staging to verify database triggers, RBAC, and check-in atomicity before opening public registrations.
