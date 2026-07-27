# Cassia Furnishers — Database Design

MongoDB Atlas with Mongoose ODM. All collections use timestamps (`createdAt`, `updatedAt`) unless noted.

## Entity Relationship Diagram

```
┌──────────┐       ┌──────────┐       ┌──────────┐
│   User   │──1:N──│  Order   │──N:1──│ Product  │
└────┬─────┘       └──────────┘       └────┬─────┘
     │                                      │
     │1:1                          N:1     │
┌────▼─────┐       ┌──────────┐    ┌───────▼──────┐
│   Cart   │──N:1──│ Product  │───│   Category   │
└──────────┘       └──────────┘    └──────────────┘
     │
┌────▼─────┐       ┌──────────┐
│ Wishlist │──N:1──│ Product  │
└──────────┘       └──────────┘

┌──────────┐       ┌──────────┐       ┌─────────────┐
│  User    │──1:N──│ Address  │       │   Review    │
└──────────┘       └──────────┘       │ (User+Product)│
                                      └─────────────┘

┌──────────┐       ┌─────────────┐
│  Coupon  │       │ ImportBatch │
└──────────┘       └─────────────┘
```

---

## Users

**Collection:** `users`

| Field | Type | Notes |
|-------|------|-------|
| name | String | Required |
| email | String | Unique, indexed |
| password | String | bcrypt hashed (credentials provider) |
| role | Enum | `customer` \| `admin`, default `customer` |
| image | String | Profile avatar URL |
| phone | String | Optional |
| emailVerified | Date | NextAuth compatibility |
| isActive | Boolean | Soft disable |
| lastLoginAt | Date | Analytics |

**Indexes:** `{ email: 1 }` unique, `{ role: 1 }`, `{ createdAt: -1 }`

---

## Categories

**Collection:** `categories`

| Field | Type | Notes |
|-------|------|-------|
| name | String | e.g. "Chairs" |
| slug | String | Unique, URL-safe |
| description | String | SEO text |
| image | Object | `{ url, publicId, alt }` |
| parent | ObjectId | Self-ref for nesting (optional) |
| isActive | Boolean | Default true |
| sortOrder | Number | Display ordering |
| productCount | Number | Denormalized counter |

**Indexes:** `{ slug: 1 }` unique, `{ isActive: 1, sortOrder: 1 }`, `{ parent: 1 }`, text on `name`

**Seed categories:** Chairs, Beds, Sofas, Dining Tables, Coffee Tables, Office Chairs, Wardrobes, TV Units, Bookshelves, Study Tables, Outdoor Furniture

---

## Products

**Collection:** `products`

| Field | Type | Notes |
|-------|------|-------|
| name | String | Generated or manual |
| slug | String | Unique, indexed |
| description | String | Full description |
| shortDescription | String | Card preview |
| category | ObjectId | Ref → Category |
| categorySlug | String | Denormalized for fast filters |
| images | Array | `[{ url, publicId, alt, isPrimary, sortOrder }]` |
| price | Number | INR, required |
| compareAtPrice | Number | Strike-through price |
| costPrice | Number | Admin only, margin calc |
| sku | String | Unique stock keeping unit |
| stock | Number | Available quantity |
| lowStockThreshold | Number | Alert threshold |
| specifications | Array | `[{ key, value }]` |
| dimensions | Object | `{ width, height, depth, unit }` |
| materials | [String] | e.g. ["Teak", "Leather"] |
| colors | [String] | Available colors |
| tags | [String] | Searchable tags |
| isFeatured | Boolean | Homepage featured |
| isNewArrival | Boolean | New arrivals section |
| isBestSeller | Boolean | Best sellers section |
| isTrending | Boolean | Trending section |
| status | Enum | `draft` \| `active` \| `archived` |
| rating | Object | `{ average: Number, count: Number }` |
| seo | Object | `{ title, description, keywords }` |
| importMeta | Object | `{ batchId, originalFilename, importMethod }` |
| viewCount | Number | Analytics |

**Indexes:**
- `{ slug: 1 }` unique
- `{ category: 1, status: 1, createdAt: -1 }`
- `{ categorySlug: 1, status: 1, price: 1 }`
- `{ status: 1, isFeatured: 1 }`, `{ status: 1, isNewArrival: 1 }`
- `{ status: 1, isBestSeller: 1 }`, `{ status: 1, isTrending: 1 }`
- `{ price: 1 }`, `{ stock: 1 }`
- `{ sku: 1 }` unique sparse
- Text: `{ name: "text", description: "text", tags: "text" }` with weights

**Slug generation example:**
`chair-black-modern.jpg` → name: "Black Modern Chair", slug: `black-modern-chair`

---

## Orders

**Collection:** `orders`

| Field | Type | Notes |
|-------|------|-------|
| orderNumber | String | Unique human-readable ID |
| user | ObjectId | Ref → User |
| items | Array | `[{ product, name, slug, image, price, quantity, sku }]` |
| shippingAddress | Object | Snapshot at order time |
| billingAddress | Object | Snapshot at order time |
| subtotal | Number | |
| discount | Number | |
| shippingCost | Number | |
| tax | Number | |
| total | Number | |
| couponCode | String | Applied coupon |
| couponDiscount | Number | |
| status | Enum | `pending` → `delivered` / `cancelled` |
| paymentStatus | Enum | `pending` \| `paid` \| `failed` \| `refunded` |
| paymentMethod | String | razorpay, etc. |
| razorpayOrderId | String | |
| razorpayPaymentId | String | |
| trackingNumber | String | |
| notes | String | Customer notes |
| statusHistory | Array | `[{ status, timestamp, note }]` |

**Indexes:** `{ orderNumber: 1 }` unique, `{ user: 1, createdAt: -1 }`, `{ status: 1 }`, `{ paymentStatus: 1 }`, `{ createdAt: -1 }`

---

## Cart

**Collection:** `carts`

| Field | Type | Notes |
|-------|------|-------|
| user | ObjectId | Ref → User (authenticated) |
| sessionId | String | Guest cart identifier |
| items | Array | `[{ product, quantity, addedAt }]` |
| couponCode | String | Applied coupon |

**Indexes:** `{ user: 1 }` unique sparse, `{ sessionId: 1 }` unique sparse, `{ updatedAt: 1 }` TTL optional for guest carts

---

## Wishlist

**Collection:** `wishlists`

| Field | Type | Notes |
|-------|------|-------|
| user | ObjectId | Ref → User, unique |
| items | Array | `[{ product, addedAt }]` |

**Indexes:** `{ user: 1 }` unique, `{ "items.product": 1 }`

---

## Addresses

**Collection:** `addresses`

| Field | Type | Notes |
|-------|------|-------|
| user | ObjectId | Ref → User |
| type | Enum | `shipping` \| `billing` \| `both` |
| fullName | String | |
| phone | String | |
| addressLine1 | String | |
| addressLine2 | String | |
| city | String | |
| state | String | |
| postalCode | String | |
| country | String | Default "India" |
| isDefault | Boolean | |

**Indexes:** `{ user: 1 }`, `{ user: 1, isDefault: 1 }`

---

## Reviews

**Collection:** `reviews`

| Field | Type | Notes |
|-------|------|-------|
| product | ObjectId | Ref → Product |
| user | ObjectId | Ref → User |
| rating | Number | 1–5 |
| title | String | |
| comment | String | |
| images | [String] | Review photos |
| isVerifiedPurchase | Boolean | |
| isApproved | Boolean | Moderation |
| helpfulCount | Number | |

**Indexes:** `{ product: 1, createdAt: -1 }`, `{ product: 1, user: 1 }` unique, `{ isApproved: 1 }`

---

## Coupons

**Collection:** `coupons`

| Field | Type | Notes |
|-------|------|-------|
| code | String | Unique uppercase |
| type | Enum | `percentage` \| `fixed` |
| value | Number | Discount amount |
| minOrderAmount | Number | |
| maxDiscount | Number | Cap for percentage |
| usageLimit | Number | Total uses allowed |
| usedCount | Number | |
| isActive | Boolean | |
| expiresAt | Date | |

**Indexes:** `{ code: 1 }` unique, `{ isActive: 1, expiresAt: 1 }`

---

## Import Batches

**Collection:** `importbatches`

Tracks bulk ZIP imports for audit and rollback.

| Field | Type | Notes |
|-------|------|-------|
| filename | String | Original ZIP name |
| status | Enum | `processing` \| `completed` \| `failed` |
| totalFiles | Number | |
| processedFiles | Number | |
| createdProducts | Number | |
| createdCategories | Number | |
| importErrors | Array | `[{ file, message }]` |
| importMethod | Enum | `folder` \| `ai` |
| uploadedBy | ObjectId | Admin user |

**Indexes:** `{ status: 1 }`, `{ createdAt: -1 }`

---

## Search Optimization

### Text Index (Products)
```javascript
db.products.createIndex(
  { name: "text", description: "text", tags: "text", shortDescription: "text" },
  { weights: { name: 10, tags: 5, shortDescription: 3, description: 1 } }
)
```

### Compound Filter Index
```javascript
db.products.createIndex({ status: 1, categorySlug: 1, price: 1, stock: 1 })
```

### Aggregation for Shop Page
Filter → Sort → Skip/Limit → Project (exclude heavy fields)

---

## Model Files

All schemas live in `src/models/`:

- `user.model.ts`
- `category.model.ts`
- `product.model.ts`
- `order.model.ts`
- `cart.model.ts`
- `wishlist.model.ts`
- `address.model.ts`
- `review.model.ts`
- `coupon.model.ts`
- `import-batch.model.ts`
- `index.ts` (barrel export)
