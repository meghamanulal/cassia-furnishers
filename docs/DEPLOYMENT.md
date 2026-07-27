# Cassia Furnishers — Deployment Guide

## Pre-deploy checklist

- [ ] MongoDB Atlas cluster provisioned with network access configured
- [ ] All required environment variables set on hosting platform
- [ ] `NEXT_PUBLIC_APP_URL` set to production domain (e.g. `https://cassiafurnishers.com`)
- [ ] `AUTH_SECRET` generated (`openssl rand -base64 32`)
- [ ] Database seeded (`npm run seed` + `npm run seed:products`)
- [ ] Cloudinary configured (required for bulk import in production)
- [ ] Razorpay keys configured (optional — dev fallback exists without keys)
- [ ] Production build passes: `npm run build`

## Required environment variables

| Variable | Required | Notes |
|----------|----------|-------|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `AUTH_SECRET` | Yes | Min 32 characters |
| `NEXT_PUBLIC_APP_URL` | Yes | Production site URL |
| `AUTH_URL` | Yes | Same as `NEXT_PUBLIC_APP_URL` |
| `CLOUDINARY_CLOUD_NAME` | Import | Required for admin ZIP import in production |
| `CLOUDINARY_API_KEY` | Import | |
| `CLOUDINARY_API_SECRET` | Import | |
| `RAZORPAY_KEY_ID` | Payments | Optional for dev-mode checkout |
| `RAZORPAY_KEY_SECRET` | Payments | |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Payments | |

## Deploy to Vercel

1. Push repository to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set root directory to project folder
4. Add all environment variables from `.env.example`
5. Deploy

```bash
npm run build   # verify locally first
```

## Post-deploy

1. Visit `/api/health` — confirm `database.connected: true`
2. Log in at `/login` with seeded admin credentials
3. Verify `/sitemap.xml` and `/robots.txt`
4. Test checkout flow end-to-end
5. Rotate any credentials shared during setup

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run seed` | Categories + admin user |
| `npm run seed:products` | Sample products + CASSIA10 coupon |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript validation |
| `npm run lint` | ESLint |

## Security notes

- Never commit `.env.local` — only `.env.example` is tracked
- Admin routes are protected by middleware + role checks
- Login `callbackUrl` is sanitized against open redirects
- ZIP imports validate paths (zip-slip protection) and entry size limits
- Production requires `AUTH_SECRET` and `MONGODB_URI` (enforced at startup)
