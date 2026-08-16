# The $100 Man

On-demand gig-labor booking platform. One worker. Four hours. One hundred dollars.

Customers browse vetted workers, view real-time availability on a calendar, and
submit job requests directly through the website. The business owner reviews
each request and confirms or declines it.

Built with **Next.js 16** (App Router), **Prisma** ORM with **SQLite**, and a
polished design system on **Tailwind CSS 4** + **shadcn/ui**.

---

## Tech Stack

| Technology      | Purpose                                              |
| --------------- | ---------------------------------------------------- |
| Next.js 16      | Full-stack React framework with App Router           |
| React 19        | UI library                                           |
| TypeScript 5    | Type-safe JavaScript                                 |
| Prisma 6        | Database ORM with type-safe queries                  |
| SQLite          | Lightweight file-based database (zero-config)        |
| Tailwind CSS 4  | Utility-first styling with custom design tokens      |
| shadcn/ui       | Accessible component library (Dialog, etc.)          |
| Framer Motion   | Page-section transitions                             |
| Lucide React    | Icon library                                         |
| Sonner          | Toast notifications                                  |
| date-fns        | Calendar / date utilities                            |
| Zod             | API request validation                               |

---

## Getting Started

### Prerequisites

- **Node.js 18+** (or [Bun](https://bun.sh))
- A package manager: `npm`, `yarn`, or `bun`

### Setup

```bash
# 1. Install dependencies
bun install        # or: npm install

# 2. Copy the environment template
cp .env.example .env

# 3. Generate the Prisma client
bun run db:generate   # or: npx prisma generate

# 4. Create the database + tables
bun run db:push       # or: npx prisma db push

# 5. Seed the database (creates the demo worker + availability)
bun run db:seed       # or: npx prisma db seed

# 6. Start the dev server
bun run dev           # or: npm run dev
```

Open **http://localhost:3000** in your browser.

### Environment Variables

| Variable      | Description                              | Default                       |
| ------------- | ---------------------------------------- | ----------------------------- |
| `DATABASE_URL`| SQLite connection string (file path)     | `file:./../db/custom.db`      |

See [`.env.example`](./.env.example). In production, set these in your hosting
platform's dashboard — a local `.env` file does not reach production.

---

## Database Commands

```bash
bun run db:generate   # Regenerate the Prisma client after schema changes
bun run db:push       # Push schema changes to the database (no migration)
bun run db:migrate    # Create and apply a migration (dev)
bun run db:reset      # Reset the database and re-run migrations
bun run db:seed       # Seed demo data (1 worker + 15 availability slots)
```

---

## Project Structure

```
├── prisma/
│   ├── schema.prisma          # Worker, WorkerAvailability, WorkerJobRequest, WorkerApplication
│   └── seed.ts                # Seeds Ismael Cruz + 15 availability dates
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout: DM Serif Display + Manrope fonts, Sonner toaster
│   │   ├── page.tsx           # Main SPA: Home, Meet Our Men, Book Now, Work With Us
│   │   ├── globals.css        # Design tokens, .eyebrow, .field-input, .font-display
│   │   └── api/
│   │       ├── workers/
│   │       │   ├── route.ts                # GET all active workers + future availability
│   │       │   └── [id]/
│   │       │       ├── route.ts            # GET single worker by ID
│   │       │       └── request/route.ts    # POST job request (validated)
│   │       └── applications/route.ts       # POST worker application (validated)
│   ├── components/
│   │   ├── site-header.tsx          # Responsive nav with mobile hamburger
│   │   ├── worker-card.tsx          # Worker profile card
│   │   ├── worker-booking-dialog.tsx  # Calendar + job request modal
│   │   └── ui/                      # shadcn/ui component library
│   └── lib/
│       ├── db.ts            # Prisma client singleton
│       ├── types.ts         # Shared frontend types + constants
│       └── utils.ts         # cn() class merge helper
├── db/
│   └── custom.db            # SQLite database file (gitignored)
├── .env.example
└── next.config.ts           # standalone output
```

---

## API Endpoints

| Method | Path                          | Purpose                                    |
| ------ | ----------------------------- | ------------------------------------------ |
| GET    | `/api/workers`                | All active workers with future availability |
| GET    | `/api/workers/[id]`           | Single worker by CUID + future availability |
| POST   | `/api/workers/[id]/request`   | Submit a job request (validated, pending)   |
| POST   | `/api/applications`           | Submit a worker application (validated, new)|

All endpoints use Next.js Route Handlers with `try/catch` error handling and
appropriate HTTP status codes (400 validation, 404 not found, 500 server error).

---

## Website Sections

The site is a single-page app that toggles between four sections via React
state (no full page reloads), with smooth Framer Motion transitions:

1. **Home** — Hero pitch ($100 / 4 hours), 7 service categories, "How It Works"
   explainer, featured worker preview, and a worker recruitment CTA.
2. **Meet Our Men** — Full worker directory with profile cards. Click "View
   availability & book" to open the booking dialog.
3. **Book Now** — Sticky pricing sidebar + general booking form (name, email,
   phone, service category, preferred date, location, job description).
4. **Work With Us** — Worker recruitment form with toggleable skill chips.

### Worker Booking Dialog

The most complex component. Opens as a centered modal containing the worker's
full profile, an interactive month calendar with four visual states
(green = available, dark green = selected, red = booked, gray = past), and a
job request form that appears when a date is selected. Submits to
`/api/workers/[id]/request`.

---

## Pricing Stipulation

**$100 covers labor hours only.** Any extra costs (gas, materials, specialty
tools, supplies) are quoted separately and covered by the customer. This
stipulation appears in the hero trust bar, the Book Now pricing sidebar, and
the footer.

---

## Production Build

```bash
bun run build      # Creates optimized standalone bundle in .next/standalone
bun run start      # Serves the production build
```

The project uses Next.js `output: "standalone"`, which bundles everything into
a self-contained directory. Deploy to any Node.js-capable platform (Vercel,
Railway, Render, Fly.io, a VPS, or Docker). The SQLite database file must be
mounted to a persistent volume in production.
