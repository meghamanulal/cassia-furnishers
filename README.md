# Cassia Furnishers

Premium furniture e-commerce platform built with Next.js 15, MongoDB, and modern web technologies.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Required: MONGODB_URI, AUTH_SECRET (min 32 chars)
# Optional: SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD for admin user

# Seed categories + admin user
npm run seed

# Seed sample products (requires categories seeded first)
npm run seed:products

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — Health check at `/api/health`

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS v4, ShadCN UI
- **Backend:** Server Actions, API Routes
- **Database:** MongoDB Atlas + Mongoose
- **Auth:** NextAuth (Phase 2)
- **Media:** Cloudinary (Phase 4)
- **Payments:** Razorpay (Phase 3)
- **Animations:** Framer Motion, GSAP, Lenis

## Project Structure

```
src/
├── app/(store)/     # Customer-facing pages
├── app/(admin)/     # Admin dashboard (Phase 5)
├── app/api/         # API routes
├── actions/         # Server Actions
├── components/      # UI components
├── config/          # App & env configuration
├── lib/             # Utilities & integrations
├── models/          # Mongoose schemas
└── types/           # TypeScript definitions
```

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Database Design](./docs/DATABASE.md)
- [Development Phases](./docs/PHASES.md)

## Development Phases

| Phase | Status |
|-------|--------|
| 1 — Foundation | ✅ Complete |
| 2 — Auth & DB | ✅ Complete |
| 3 — E-commerce | ✅ Complete |
| 4 — Bulk Import | ✅ Complete |
| 5 — Admin Dashboard | ✅ Complete |
| 6 — Animations & SEO | ✅ Complete |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run seed` | Seed categories + admin user |
| `npm run seed:products` | Seed sample products |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Deployment

See [Deployment Guide](./docs/DEPLOYMENT.md) for production checklist and Vercel setup.

## License

Private — Cassia Furnishers
