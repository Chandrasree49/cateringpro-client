# Project Name

CaterPro

## Short Description

CaterPro is a modern, full-stack catering service management platform connecting event hosts with verified professional catering businesses. Customers can explore fixed-price catering packages with complete embedded menus, submit booking requests for weddings, corporate events, birthdays, and gatherings, track event progress in real time, and pay securely only after service completion. Powered by Next.js, Express, MongoDB, Better Auth (JWT/JWKS), Stripe Checkout, and the Gemini API, CaterPro features role-based access control, MongoDB aggregation analytics, and an AI-powered catering assistant.

## Live URL
- Live Client URL: *(add your deployed client URL here)*
- Server API URL: *(add your deployed server URL here)*

## Key Features
- Custom **Herb & Saffron Atelier** visual identity (`Playfair Display` + `Plus Jakarta Sans`)
- **BetterAuth** authentication with MongoDB Adapter, **JWT plugin**, and Google OAuth
- Role-based dashboards: **Customer**, **Catering Manager**, and **Admin**
- Backend-powered search, category/price filtering, sorting, and pagination on `/packages`
- Embedded menu items inside catering packages (no separate menu management page)
- **Pay-After-Service-Completion** workflow with Stripe Checkout & server-side verification
- **Recharts** visualizations powered by MongoDB aggregation pipelines
- **CaterPro Assistant** AI chatbot grounded in real available package data
- Responsive layout, Framer Motion animations, Sonner toast notifications, custom 404 & 403 pages

## NPM Packages Used
- `next`, `react`, `react-dom`, `tailwindcss`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `framer-motion`
- `lucide-react`
- `recharts`
- `sonner`
- `zod`, `clsx`, `tailwind-merge`

## Environment Variables
Create `.env.local` (or `.env`) with:
```env
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
DB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_IMGBB_API_KEY=
```

## Scripts
```bash
npm install
npm run dev
npm run build
npm run start
```
