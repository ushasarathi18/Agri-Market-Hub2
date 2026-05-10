# AgriMarket 2026

India's premier full-stack agricultural marketplace — Flipkart/Amazon-style — connecting farmers and buyers for fresh produce, fruits, and farm supplies.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm --filter @workspace/agrimarket run dev` — run the React frontend (port from $PORT, proxied at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind CSS + shadcn/ui + Recharts + jsPDF
- API: Express 5 + Drizzle ORM + PostgreSQL
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- AI: Replit AI Integrations (OpenAI-compatible), model gpt-4.1, streaming SSE

## Where things live

- `artifacts/agrimarket/` — React frontend (Vite)
  - `src/App.tsx` — All routes + context providers
  - `src/pages/` — All pages (Home, Products, ProductDetail, Cart, Checkout, Orders, Schemes, DiseaseDetect, Chatbot, Login, Register, SellerDashboard, AdminDashboard)
  - `src/components/` — Shared components (Navbar, ProductCard, PriceChart, FloatingChatBot)
  - `src/contexts/` — AuthContext, ThemeContext, LanguageContext, CartContext
  - `src/lib/api.ts` — Typed fetch client + all API types
- `artifacts/api-server/` — Express 5 API
  - `src/routes/` — auth, categories, products, cart, orders, schemes, users, stats, openai, health
  - `src/lib/auth.ts` — JWT middleware
  - `src/app.ts` — Mounts router at /api
- `lib/db/src/schema/index.ts` — Source of truth for DB schema (Drizzle)
- `lib/api-spec/` — OpenAPI spec + Orval config

## Architecture decisions

- Role-based auth: user (buyer) / seller / admin — JWT, 7-day expiry, SHA256+salt password hashing
- Seasonal pricing: products have season field; price history seeded with 14 days of realistic data
- Language context (6 langs): EN/HI/KN/TE/ML/TA — translations in LanguageContext.tsx
- Dark/light mode: ThemeContext with CSS variable-based theming
- AI integrations: Disease detection (GPT-4.1 vision) + streaming chat (SSE) via Replit AI proxy

## Product

- Browse 30 products: 15 vegetables + 15 fruits (soil/fertilizers as category)
- Price graphs with 14-day history (Recharts)
- Cart, checkout with COD/Online payment (5% online discount)
- PDF payment slip download (jsPDF)
- Government schemes browser (8 schemes with multilingual support)
- AI plant disease detection (image upload → GPT-4.1 vision)
- AI farming chatbot with streaming (AgriBot)
- Seller dashboard (product/order management)
- Admin dashboard (stats, user management)

## Demo Accounts (password: admin123)

- Buyer: user@agrimarket.com / admin123 / role: user
- Seller: seller@agrimarket.com / admin123 / role: seller
- Admin: admin@agrimarket.com / admin123 / role: admin

## Gotchas

- Password hash: SHA256(password + "agrimarket_salt") — login API requires role field
- Stats route is at /api/stats/dashboard (not /api/stats)
- API server must be rebuilt after route changes (auto-rebuild on workflow restart)
- Vite Radix UI DropdownMenu needs a restart after new deps to avoid duplicate React instance error
- The OpenAPI codegen generates hooks at `lib/api-client-react/src/generated/`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
