# MIRCHI — Premium Indian Streetwear Platform

## Original Problem Statement
Build a premium modern Indian streetwear e-commerce platform inspired by hype Indian brands (Snitch, Bewakoof, The Souled Store, Urban Monkey). Premium, Gen-Z focused, mobile-first, fast, dark luxury streetwear aesthetic. Print-on-demand zero inventory model. Full enterprise admin dashboard. Designs provided in Mirchi design system zip.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + react-router-dom 7 + recharts (admin) + axios + Material Symbols Outlined + Syne display + Manrope body
- **Backend**: FastAPI + Motor (async MongoDB) + Pydantic v2
- **Auth**: JWT (email/password) + Emergent Google OAuth (dual)
- **AI**: Emergent Universal LLM (Claude Sonnet 4.5) for fashion concierge chatbot
- **Payments**: Stripe via emergentintegrations (test keys ready)
- **Brand**: "Mirchi Red" (#E31E24) on triple-black canvas, glass-morphism, asymmetric layouts

## Personas
1. **Streetwear Buyer (Gen-Z)** — Browse, add to cart, COD or Stripe checkout, track orders
2. **Limited Drop Hunter** — Hits countdown drops, scarcity-driven flow
3. **Admin (Owner)** — Manages products, orders, fulfillment, customers via dashboard
4. **Wholesale Retailer** — (planned) bulk pricing, MOQ, B2B catalog

## Implemented (2026-02-09)
- ✅ 28 seeded products across 6 categories (tees/hoodies/jackets/pants/accessories/sneakers)
- ✅ 3 working coupons (MIRCHI100, FIRSTDROP, LIMITED20)
- ✅ Auth: signup/login/logout (JWT) + Emergent Google OAuth callback flow + admin login
- ✅ Storefront pages: Home (hero/countdown/new drops/editorial/IG marquee/reviews/limited), Shop (filters/search/sort), Product Detail (gallery/reviews/AI urgency), Cart, Checkout (Stripe + COD + coupons + GST + shipping), Order Success (Stripe polling), Order Tracking (timeline)
- ✅ Collection routes: New Arrivals, Bestsellers, Limited Drop (with countdown hero), Sale, Anime
- ✅ Profile: overview, orders, wishlist, addresses
- ✅ Admin: Dashboard (KPIs + recharts revenue chart + order status pie + top products + recent orders), Products CRUD, Orders management with status updates + tracking, Customers CRM with LTV
- ✅ AI Concierge chatbot (FAB + chat UI, persistent sessions)
- ✅ WhatsApp FAB, mobile bottom nav, cart drawer, glass-deep nav, ticker promo strip
- ✅ Static pages: About, Contact, FAQ, Shipping, Returns, Privacy, Terms
- ✅ Seeded sample reviews (8) and admin/demo accounts

## Backlog (P0)
- ✅ Backend testing pass (95.3%)
- ✅ Frontend e2e testing pass (95% post-fix)
- ✅ PWA install prompt + service worker + push notifications scaffold
- ✅ AI Size Recommender on product page
- ✅ Influencer Hub Lab page (`/influencers`)
- ✅ Wholesale B2B portal (`/wholesale`, `/retailer-portal`)
- ✅ Shiprocket/Delhivery courier sync (mocked — POST /api/admin/orders/{id}/sync-courier)
- ✅ Email/WhatsApp notification stubs (POST /api/notifications/order/{id}, /influencer-application, /wholesale-application)
- ✅ Removed "Made with Emergent" badge

## Backlog (P1)
- Real Shiprocket/Delhivery API hookup (currently mocked sync endpoint)
- Real SendGrid/Resend email + Twilio/Gupshup WhatsApp delivery (currently logged to db.notification_logs)
- AI search & recommendation embeddings on /shop
- 2FA for admin accounts

## Backlog (P2)
- PWA support / installable
- Affiliate dashboard
- Loyalty points redemption flow
- Razorpay/PhonePe alternate gateways
- Shiprocket/Delhivery API integration
- Heatmaps + Meta/Google Pixel tracking
- AI search & recommendation embeddings
- Multi-language (Hindi/regional)

## File Structure
```
/app/backend/
├── server.py        # All API endpoints
├── models.py        # Pydantic models
├── auth_utils.py    # JWT + Emergent OAuth helpers
├── seed_data.py     # Run: python seed_data.py
└── .env

/app/frontend/src/
├── App.js           # Router
├── contexts/        # Auth, Cart
├── components/
│   ├── layout/      # TopNav, BottomNav, Footer, MainLayout
│   ├── ProductCard, CartDrawer, AIChat, CountdownTimer
├── pages/
│   ├── Home, Shop, ProductDetail, Cart, Checkout, OrderSuccess, OrderTracking
│   ├── Login, Signup, AuthCallback, Profile (+sub)
│   ├── StaticPages (About, Contact, FAQ, policies)
│   ├── shop/        # NewArrivals, BestSellers, LimitedDrop, Sale
│   └── admin/       # AdminLayout, Login, Dashboard, Orders, Products, Customers
└── lib/api.js       # axios instance + helpers
```

## Test Credentials
See /app/memory/test_credentials.md
