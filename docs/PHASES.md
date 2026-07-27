# Cassia Furnishers — Development Phases

Structured delivery plan. Each phase requires approval before proceeding.

---

## Phase 1: Foundation ✅

**Goal:** Establish production-grade architecture before writing feature code.

### Deliverables
- [x] Next.js 15 project scaffold (App Router, TypeScript, Tailwind v4)
- [x] ShadCN UI initialized
- [x] Enterprise folder structure
- [x] Mongoose schemas with indexes (10 collections)
- [x] Environment configuration with Zod validation
- [x] MongoDB connection utility (cached, serverless-safe)
- [x] TypeScript types & constants
- [x] Architecture documentation
- [x] Database design documentation
- [x] Health check API endpoint
- [x] Seed script scaffold for default categories

### Approval checkpoint
Review architecture, schemas, and folder structure before Phase 2.

---

## Phase 2: Authentication & Database Integration ✅

**Goal:** Secure user system with MongoDB persistence.

### Deliverables
- [x] NextAuth.js v5 configuration (credentials provider)
- [x] User registration & login flows
- [x] Role-based access control (`customer`, `admin`)
- [x] Protected admin & account middleware
- [x] Rate limiting on auth endpoints
- [x] Session management (JWT, 30-day)
- [x] Database seed script (admin user + categories)
- [x] Auth Server Actions
- [x] Login/register UI (premium split-screen design)

### Dependencies
- `MONGODB_URI` configured
- `AUTH_SECRET` or `NEXTAUTH_SECRET` generated

### Approval checkpoint
Review auth flows before Phase 3.

---

## Phase 3: Core E-commerce Features ✅

**Goal:** Full shopping experience for customers.

### Deliverables
- [x] Premium homepage (hero, categories, featured, new arrivals, best sellers, brand story, testimonials, newsletter)
- [x] Shop page with filters, sort, pagination
- [x] Category pages (`/shop/[category]`)
- [x] Product detail page with gallery, specs, JSON-LD schema
- [x] Cart (guest session + authenticated)
- [x] Wishlist (authenticated)
- [x] Search system with MongoDB text indexes
- [x] Checkout flow with address capture
- [x] Razorpay payment integration (+ dev mode fallback)
- [x] Order confirmation & tracking
- [x] User account pages (orders, wishlist, addresses, settings)
- [x] Address management
- [x] Coupon system (CASSIA10 seed coupon)
- [x] Related products
- [x] Product seed script (`npm run seed:products`)

### Approval checkpoint
Review shopping experience before Phase 4.

---

## Phase 4: Bulk Import System ✅

**Goal:** Admin uploads ZIP → products appear automatically.

### Deliverables
- [x] ZIP upload endpoint (`POST /api/admin/import`)
- [x] Import progress polling (`GET /api/admin/import/[batchId]`)
- [x] Folder-based category detection (auto-create categories)
- [x] Cloudinary batch upload (+ dev fallback)
- [x] Auto name/slug generation
- [x] Product bulk insert with ImportBatch tracking
- [x] OpenAI Vision integration for flat-file imports
- [x] Filename heuristic fallback categorization
- [x] Admin import UI with drag-drop, progress bar, history

### Approval checkpoint
Review bulk import before Phase 5.

### Example flow
```
products.zip
  chairs/chair-black-modern.jpg
  → Category: Chairs
  → Name: Black Modern Chair
  → Slug: black-modern-chair
  → Cloudinary upload → MongoDB insert
```

---

## Phase 5: Admin Dashboard ✅

**Goal:** Complete back-office management.

### Deliverables
- [x] Dashboard with revenue, orders, product, user stats
- [x] Product CRUD with image management
- [x] Category CRUD (unlimited categories)
- [x] Order management & status updates
- [x] Customer management
- [x] Analytics charts (revenue, status, category, customer growth)
- [x] Bulk actions (activate, archive, feature, delete)

### Admin routes
- `/admin` — Dashboard overview
- `/admin/products`, `/admin/products/new`, `/admin/products/[id]`
- `/admin/categories`
- `/admin/orders`, `/admin/orders/[orderNumber]`
- `/admin/customers`
- `/admin/analytics`
- `/admin/import` (Phase 4)

### Approval checkpoint
Review admin dashboard before Phase 6.

---

## Phase 6: Animations, SEO & Optimization ✅

**Goal:** Premium feel + production performance.

### Deliverables
- [x] Framer Motion scroll reveals & staggered product grids
- [x] GSAP hero entrance & parallax scroll effects
- [x] Lenis smooth scroll provider
- [x] Animated mega menu, search overlay, cart badge, wishlist, cart items
- [x] Dynamic metadata & Open Graph helpers (`lib/seo/metadata.ts`)
- [x] Sitemap (`/sitemap.xml`) & robots.txt
- [x] JSON-LD: Organization, WebSite, Product, Category, Breadcrumbs
- [x] Next/Image AVIF/WebP formats (configured in `next.config.ts`)
- [x] Error boundaries (`error.tsx`) & loading skeletons
- [x] Custom 404 page for storefront

### Approval checkpoint
Final review — platform complete.

---

## Environment Setup Order

1. **Phase 1** — Copy `.env.example` → `.env.local`
2. **Phase 2** — Add MongoDB Atlas URI + NextAuth secret
3. **Phase 3** — Add Razorpay keys
4. **Phase 4** — Add Cloudinary credentials
5. **Phase 4+** — Add OpenAI API key (optional, AI import)

```bash
cp .env.example .env.local
npm run dev
```

Health check: `GET /api/health`
