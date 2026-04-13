# Cosmic Reviews 2 - Partner Portal & Sales Landing Page

A comprehensive web presence for Cosmic Reviews 2, a SaaS reputation management platform with a public sales landing page and private partner portal.

## Project Structure

```
D:\COSMIC2/
├── public/                    # Static assets
│   ├── index.html            # Landing page (8 sections, lead capture)
│   ├── partner-portal.html   # Partner dashboard (protected, 9 sections)
│   ├── css/
│   │   ├── global.css        # Design system + Cosmic branding
│   │   ├── landing.css       # Landing page styles
│   │   └── portal.css        # Partner portal styles
│   ├── js/
│   │   ├── auth.js           # Supabase JWT authentication
│   │   ├── auth-updated.js   # Enhanced auth with signup/login
│   │   ├── api.js            # Supabase REST API client
│   │   ├── api-updated.js    # Enhanced API with full CRUD
│   │   └── portal.js         # Partner dashboard logic
│   └── assets/               # Images, icons, brand assets
├── supabase/
│   └── migrations/           # SQL migrations for database schema
│       ├── 001_create_partners_table.sql
│       ├── 002_create_clients_table.sql
│       ├── 003_create_commissions_table.sql
│       ├── 004_create_gamification_table.sql
│       └── 005_create_leads_table.sql
├── netlify/
│   └── functions/            # Serverless functions (API endpoints)
├── netlify.toml              # Netlify deployment config
├── .env.example              # Environment variables template
├── README.md                 # This file
├── QUICK_START.md            # 5-minute quick start reference
├── SUPABASE_SETUP.md         # Database setup guide
├── INTEGRATION_TEST_GUIDE.md # Step-by-step verification (run after Supabase)
├── INTEGRATION_GUIDE.md      # Frontend-backend integration details
├── DEPLOYMENT_CHECKLIST.md   # Complete deployment phases
├── FILES_CREATED_SESSION_2.md # Manifest of backend files
└── PROJECT_STATUS.md         # Current status and remaining tasks
```

## Tech Stack

- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Design Philosophy**: Apple iOS native patterns - minimalist, calm, native-over-custom
- **Backend**: Supabase (PostgreSQL + Auth)
- **Hosting**: Netlify (Static + Serverless Functions)
- **Design Tool**: Google Stitch for initial layouts
- **Branding**: Cosmic Reviews 2 purple (#7C3AED) + modern minimalist dashboard aesthetic

## 🚀 Quick Start

**New developer?** Start here: **[NEXT_STEPS.md](./NEXT_STEPS.md)** (1 hour to fully integrated system)

**Need to find a specific guide?** See **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)** for a complete map of all documentation

This guide walks you through:
1. Creating a Supabase project (5 min)
2. Running database migrations (10 min)
3. Setting up environment variables (2 min)
4. Running integration tests (45 min)

---

## Setup Instructions

### 1. Supabase Backend Setup

**[See SUPABASE_SETUP.md for detailed instructions](./SUPABASE_SETUP.md)**

Quick start:
1. Create Supabase project at https://supabase.com
2. Run SQL migrations from `supabase/migrations/` directory
   - All migrations include RLS policies for data isolation
3. Get API credentials and save to `.env`

```bash
# .env file
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

**Tables created:**
- `partners` - Partner accounts (with JWT-based authentication)
- `clients` - Customer records (isolated by partner)
- `commissions` - Monthly commission tracking (isolated by partner)
- `gamification` - Leaderboard data (public ranking, private stats)
- `leads` - Landing page form submissions (for WhatsApp bot)

### 2. Frontend Integration

**[See INTEGRATION_GUIDE.md for detailed instructions](./INTEGRATION_GUIDE.md)**

Quick start:
1. Replace `public/js/auth.js` with `public/js/auth-updated.js`
2. Replace `public/js/api.js` with `public/js/api-updated.js`
3. Update `public/js/portal.js` with real API calls (see guide)
4. Set environment variables in `.env`

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key (public, for frontend)
- `VITE_ZAPIER_WEBHOOK_URL`: Zapier webhook for WhatsApp bot integration
- `VITE_GTM_ID`: Google Tag Manager container ID
- `VITE_META_PIXEL_ID`: Meta Pixel ID for conversion tracking
- `VITE_APP_ENV`: `development` or `production`

### 4. Deploy to Netlify

1. Connect repository to Netlify
2. Set environment variables in **Site Settings** → **Build & Deploy** → **Environment**
3. Build command: `npm run build` (or let Netlify auto-detect)
4. Publish directory: `public`
5. Deploy and test all flows

## Features

### Public Landing Page
- Hero section with value proposition
- 3-tier pricing table
- Feature showcase
- Lead capture form with WhatsApp bot integration
- Social proof section
- SEO optimized

### Private Partner Portal
- Authentication (JWT via Supabase)
- Partner dashboard with stats
- Client management
- Commission tracking & analytics
- Gamification leaderboard
- Knowledge base integration
- Support materials library
- New license activation

## Design System

### Colors
- Primary: #7C3AED (purple)
- Background: #FFFFFF (white) / #F5F5F7 (light gray)
- Text Primary: #000000 (black)
- Text Secondary: #666666 (gray)
- Success: #10B981 (green)
- Neutral: #F59E0B (amber)
- Info: #3B82F6 (blue)

### Typography
- Font: Inter, Poppins, or SF Pro (sans-serif)
- Headlines: 28-32px, semi-bold/bold
- Body: 16-18px, regular
- Small: 12-14px, regular

### Components
- Buttons: Purple background, 44px min height, 8px border radius
- Cards: White, subtle shadow, 8px radius
- Forms: Light border inputs, purple focus states
- Spacing: 16px base unit, generous padding

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Deploy to Netlify
npm run deploy
```

## Status

**Phase**: 5 - Integration Testing & Third-Party Setup (Documentation Complete)
- [x] Discovery & Investigation
- [x] Architecture Design
- [x] Page Structure & Content
- [x] Landing Page Build (HTML + CSS + JS)
- [x] Partner Portal Build (HTML + CSS + JS)
- [x] Design System (global.css with all brand tokens)
- [x] Supabase Database Schema (5 migration files with RLS)
- [x] Enhanced Authentication Module (signup, login, JWT, session)
- [x] Enhanced API Client (full CRUD, webhook integration)
- [x] Portal Logic (real API integration, data binding)
- [x] Setup & Integration Guides (SUPABASE_SETUP.md, INTEGRATION_GUIDE.md)
- [x] Integration Testing Guide (INTEGRATION_TEST_GUIDE.md with 12 phases)
- [x] Integration Checklist (80+ checkboxes for tracking)
- [x] Zapier Documentation (ZAPIER_SETUP.md - WhatsApp bot)
- [x] Google Tag Manager Documentation (GTM_SETUP.md)
- [x] Meta Pixel Documentation (META_PIXEL_SETUP.md)
- [x] Documentation Index (DOCUMENTATION_INDEX.md for navigation)
- [ ] ⏳ Developer Execution (Supabase setup & integration testing)
- [ ] Deployment & End-to-End Testing

## Documentation Reference

| Document | Purpose | When to Use |
|----------|---------|------------|
| `NEXT_STEPS.md` | **Start here** - 4-step quick setup (1 hour total) | First-time setup |
| `DOCUMENTATION_INDEX.md` | Navigation map for all 12 guides | Finding the right guide |
| `DEVELOPER_REFERENCE.md` | Quick reference & common commands | Quick lookups |
| `INTEGRATION_TEST_GUIDE.md` | Detailed verification of all components | After Supabase setup |
| `INTEGRATION_CHECKLIST.md` | Progress tracking with 80+ checkboxes | Granular tracking |
| `SUPABASE_SETUP.md` | Database configuration & troubleshooting | Database help |
| `QUICK_START.md` | 5-minute API reference | API usage |
| `ZAPIER_SETUP.md` | WhatsApp bot integration (optional) | Lead notifications |
| `GTM_SETUP.md` | Google Tag Manager tracking (optional) | Analytics tracking |
| `META_PIXEL_SETUP.md` | Facebook/Instagram pixel (optional) | Ad retargeting |
| `DEPLOYMENT_CHECKLIST.md` | Production deployment phases | Going to production |

## Support

For integration help and feature documentation, see: https://knowledge-base.help/

## License

All rights reserved. Cosmic Reviews 2 © 2026
