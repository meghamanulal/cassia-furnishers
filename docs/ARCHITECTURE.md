# Cassia Furnishers — System Architecture

> Phase 1 foundation document. Premium furniture e-commerce platform built for scale (10,000+ products, thousands of concurrent visitors).

## Overview

Cassia Furnishers is a full-stack Next.js application using the App Router with server-first rendering, MongoDB for persistence, and third-party services for media, payments, and optional AI categorization.

```
┌─────────────────────────────────────────────────────────────────┐
│                         Vercel Edge/CDN                         │
└───────────────────────────────┬─────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                    Next.js 15 App (App Router)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ Store Routes │  │ Admin Routes │  │ API Routes / Actions │  │
│  │  (SSR/RSC)   │  │  (Protected) │  │   (Server Actions)   │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└───────────┬─────────────────┬──────────────────┬───────────────┘
            │                 │                  │
    ┌───────▼───────┐ ┌───────▼───────┐  ┌──────▼──────┐
    │ MongoDB Atlas │ │  Cloudinary   │  │  Razorpay   │
    └───────────────┘ └───────────────┘  └─────────────┘
            │
    ┌───────▼───────┐
    │   NextAuth    │
    └───────────────┘
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Framework | Next.js 15 (App Router) | SSR, RSC, API, Server Actions |
| Language | TypeScript | End-to-end type safety |
| Styling | Tailwind CSS v4 + ShadCN UI | Design system & components |
| Database | MongoDB Atlas + Mongoose | Document store, flexible catalog |
| Auth | NextAuth.js v5 | Session management, RBAC |
| Media | Cloudinary | Image upload, transform, CDN |
| Payments | Razorpay | Indian payment gateway |
| Animation | Framer Motion, GSAP, Lenis | Premium interactions (Phase 6) |
| Validation | Zod | Env, API, form validation |
| Deployment | Vercel | CI/CD, edge caching |

## Route Architecture

### Customer Store — `(store)` route group

| Route | Purpose |
|-------|---------|
| `/` | Premium homepage |
| `/shop` | Product listing with filters |
| `/shop/[category]` | Category pages |
| `/product/[slug]` | Product detail |
| `/cart` | Shopping cart |
| `/checkout` | Checkout flow |
| `/account/*` | Profile, orders, wishlist, addresses |
| `/search` | Search results |

### Admin — `(admin)` route group

| Route | Purpose |
|-------|---------|
| `/admin` | Dashboard analytics |
| `/admin/products` | Product CRUD |
| `/admin/categories` | Category management |
| `/admin/orders` | Order fulfillment |
| `/admin/customers` | User management |
| `/admin/import` | Bulk ZIP import |
| `/admin/analytics` | Revenue & performance |

### API Routes — `app/api/`

| Endpoint | Purpose |
|----------|---------|
| `/api/auth/[...nextauth]` | NextAuth handlers |
| `/api/products` | Product queries (pagination) |
| `/api/search` | Full-text search |
| `/api/cart` | Guest cart sync |
| `/api/webhooks/razorpay` | Payment webhooks |
| `/api/admin/import` | Bulk import processor |
| `/api/health` | Health check |

## Folder Structure

```
src/
├── app/
│   ├── (store)/              # Customer-facing pages
│   │   ├── layout.tsx
│   │   ├── page.tsx          # Homepage
│   │   ├── shop/
│   │   ├── product/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── account/
│   │   └── search/
│   ├── (admin)/              # Admin dashboard (RBAC protected)
│   │   ├── layout.tsx
│   │   └── admin/
│   ├── api/                  # REST API routes
│   ├── layout.tsx            # Root layout
│   └── globals.css
├── actions/                  # Server Actions
│   ├── auth/
│   ├── cart/
│   ├── checkout/
│   ├── products/
│   └── admin/
├── components/
│   ├── ui/                   # ShadCN primitives
│   ├── store/                # Store-specific UI
│   ├── admin/                # Admin UI
│   ├── shared/               # Cross-cutting components
│   └── providers/            # React context providers
├── config/
│   ├── env.ts                # Validated environment
│   └── site.ts               # Brand & SEO defaults
├── hooks/                    # Client hooks
├── lib/
│   ├── db/                   # MongoDB connection
│   ├── auth/                 # NextAuth config (Phase 2)
│   ├── cloudinary/           # Media upload (Phase 4)
│   ├── razorpay/             # Payments (Phase 3)
│   ├── import/               # Bulk import engine (Phase 4)
│   ├── ai/                   # Vision categorization (Phase 4)
│   ├── search/               # Search utilities (Phase 3)
│   ├── validations/          # Zod schemas
│   └── utils/                # Shared utilities
├── models/                   # Mongoose schemas
├── types/                    # TypeScript definitions
└── middleware.ts             # Auth & rate limiting (Phase 2)
```

## Data Flow Patterns

### Product Discovery
1. User visits `/shop` → Server Component fetches paginated products from MongoDB
2. Filters applied via URL search params → indexed compound queries
3. Client-side transitions via Framer Motion (Phase 6)

### Checkout
1. Cart stored in MongoDB (authenticated) or cookie session (guest)
2. Server Action validates cart → creates Order (pending)
3. Razorpay order created → client opens checkout modal
4. Webhook confirms payment → Order status updated

### Bulk Import (Phase 4)
1. Admin uploads ZIP → `/api/admin/import`
2. Server extracts → maps folders to categories
3. Images uploaded to Cloudinary in parallel batches
4. Products bulk-inserted with generated names/slugs
5. Flat images routed through AI categorization pipeline

## Security Model

| Concern | Implementation |
|---------|----------------|
| Authentication | NextAuth JWT + database sessions |
| Authorization | Role-based (`customer` \| `admin`) middleware |
| Input validation | Zod on all Server Actions & API routes |
| Rate limiting | Middleware + per-route limits (Phase 2) |
| CSRF | Next.js Server Actions built-in protection |
| XSS | React escaping + CSP headers |
| Secrets | Environment variables only, never committed |

## Performance Strategy

- **SSR/RSC** for catalog pages (SEO + fast FCP)
- **MongoDB indexes** on slug, category, price, text search fields
- **Pagination** default 24 products/page (not infinite scroll on shop)
- **Cloudinary** auto-format, auto-quality, responsive transforms
- **Image optimization** via `next/image` + Cloudinary CDN
- **Code splitting** per route group (store vs admin)
- **Caching** `unstable_cache` for category trees, featured products

## Scalability Targets

| Metric | Target |
|--------|--------|
| Products | 10,000+ |
| Concurrent users | 1,000+ |
| Search latency | < 100ms (indexed) |
| Page TTFB | < 200ms (Vercel) |
| Lighthouse Performance | 90+ |

## Phase Roadmap

See [PHASES.md](./PHASES.md) for the full delivery plan.

| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Architecture, schemas, env | ✅ Current |
| 2 | Auth + DB integration | Pending approval |
| 3 | Core ecommerce features | Pending |
| 4 | Bulk import system | Pending |
| 5 | Admin dashboard | Pending |
| 6 | Animations, SEO, optimization | Pending |
