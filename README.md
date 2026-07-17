# MediCare — Doctor Appointment & Medical Service Booking Platform

A premium, full-stack healthcare booking platform built with Next.js 16, Prisma, and shadcn/ui.

## Quick Start

```bash
# 1. Install dependencies
bun install

# 2. Set up the database
cp .env.example .env
bun run db:push
bun run db:generate

# 3. Seed demo data
bun run scripts/seed.ts

# 4. Start dev server
bun run dev
```

Open `http://localhost:3000`

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@medicare.com | admin123 |
| Doctor | james.carter@medicare.com | doctor123 |
| Patient | john.smith@email.com | patient123 |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Database**: Prisma ORM (SQLite for dev, see deployment notes for production)
- **Animations**: Framer Motion + GSAP
- **State**: Zustand + TanStack Query
- **Auth**: JWT in httpOnly cookies (bcrypt password hashing)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Home page (Hero + Features + CTA)
│   ├── services/          # Services route
│   ├── doctors/           # Doctors listing route
│   ├── how-it-works/      # How it works route
│   ├── reviews/           # Reviews route
│   ├── faq/               # FAQ route
│   ├── dashboard/         # Dashboard routes
│   │   ├── patient/
│   │   ├── doctor/
│   │   └── admin/
│   └── api/               # API routes
│       ├── auth/          # Login, register, logout, me
│       ├── appointments/  # CRUD + status management
│       ├── doctors/       # Doctor listings + availability
│       ├── prescriptions/ # Prescription CRUD
│       ├── messages/      # In-app messaging
│       └── ...
├── components/
│   ├── shared/            # Navbar, Footer, Providers, etc.
│   ├── sections/          # Hero, Features, Services, etc.
│   ├── modals/            # Auth, Booking, Doctor Profile, etc.
│   └── dashboards/        # Patient, Doctor, Admin dashboards
└── lib/                   # API client, auth, store, utils

prisma/
└── schema.prisma          # Database schema (12 models)
```

## Deploy to Vercel

### Option 1: SQLite (Simplest — works for demos)

1. Push this project to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
3. Add Environment Variable: `DATABASE_URL=file:./dev.db` (or use a persistent volume)
4. Add Environment Variable: `JWT_SECRET=your-long-random-secret-here`
5. Deploy
6. Run the seed script once: `bun run scripts/seed.ts`

> **Note**: SQLite on Vercel requires a persistent volume or external database. For production, use Option 2.

### Option 2: PostgreSQL (Recommended for production)

1. Create a free PostgreSQL database on [Neon](https://neon.tech), [Supabase](https://supabase.com), or [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
2. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Set Environment Variables on Vercel:
   - `DATABASE_URL=postgresql://...` (your Neon/Supabase connection string)
   - `JWT_SECRET=your-long-random-secret-here`
4. Deploy
5. Run migrations: `bun run db:push` (locally with the production DATABASE_URL)

## Environment Variables

Create a `.env` file:

```env
DATABASE_URL=file:./db/custom.db
JWT_SECRET=change-this-to-a-long-random-string-in-production
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `bun run dev` | Start dev server (port 3000) |
| `bun run build` | Production build |
| `bun run lint` | Run ESLint |
| `bun run db:push` | Push schema to database |
| `bun run db:generate` | Generate Prisma client |
| `bun run scripts/seed.ts` | Seed demo data |

## Features

- **3 roles**: Patient, Doctor, Admin
- **Appointment system**: Book, confirm, reject, reschedule, complete, cancel
- **Priority appointments**: Urgent care requests with urgency levels
- **Prescriptions**: Doctors write, patients view, print/PDF export
- **In-app messaging**: Doctor-patient chat within appointment context
- **Doctor schedule management**: Mark dates unavailable
- **Admin dashboard**: Stats, charts, user management, services CRUD
- **Doctor analytics**: Weekly trends, status distribution, rating trends
- **Notification preferences**: Granular control over 5 notification types
- **Dark mode**: Full light/dark theme support
- **GSAP animations**: Smooth page transitions
- **Responsive**: Mobile, tablet, desktop
